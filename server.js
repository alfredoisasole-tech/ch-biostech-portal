require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const { createClient } = require('@supabase/supabase-js');

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 5000;

// --- Supabase Storage Client ---
let supabase = null;
const hasSupabaseConf = process.env.SUPABASE_URL && 
                        !process.env.SUPABASE_URL.includes('votre-projet') && 
                        process.env.SUPABASE_URL.startsWith('http') &&
                        process.env.SUPABASE_SERVICE_KEY && 
                        !process.env.SUPABASE_SERVICE_KEY.includes('votre-service-role-key');

if (hasSupabaseConf) {
  try {
    supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
  } catch (err) {
    console.error('Failed to initialize Supabase client:', err.message);
  }
}
const BUCKET = process.env.SUPABASE_BUCKET || 'product-images';

// --- Multer (in-memory for Supabase upload) ---
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// --- Middlewares ---
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Static Files ---
app.use(express.static(path.join(__dirname), {
  index: 'index.html',
  extensions: ['html'],
}));
app.use('/nkolo-mboka', express.static(path.join(__dirname, 'admin')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ====================================================================
//  AUTH MIDDLEWARE
// ====================================================================
function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Non autorisé' });
  }
  try {
    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.adminId = decoded.id;
    next();
  } catch {
    return res.status(401).json({ error: 'Token invalide ou expiré' });
  }
}

// ====================================================================
//  HELPER: Upload image to Supabase Storage with Local Fallback
// ====================================================================
async function uploadFile(file) {
  const ext = path.extname(file.originalname);
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;

  if (supabase) {
    try {
      const { data, error } = await supabase.storage
        .from(BUCKET)
        .upload(filename, file.buffer, {
          contentType: file.mimetype,
          upsert: false,
        });
      if (!error) {
        const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(filename);
        return urlData.publicUrl;
      }
      console.warn(`Supabase upload failed, falling back to local: ${error.message}`);
    } catch (err) {
      console.warn('Supabase upload failed, falling back to local:', err.message);
    }
  }

  // Local upload fallback
  const uploadsDir = path.join(__dirname, 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  const localPath = path.join(uploadsDir, filename);
  fs.writeFileSync(localPath, file.buffer);
  return `/uploads/${filename}`;
}

// ====================================================================
//  AUTH ROUTES
// ====================================================================
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis' });
    }
    const admin = await prisma.admin.findUnique({ where: { email } });
    if (!admin) {
      return res.status(401).json({ error: 'Identifiants incorrects' });
    }
    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Identifiants incorrects' });
    }
    const token = jwt.sign({ id: admin.id, email: admin.email }, process.env.JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, email: admin.email });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ====================================================================
//  PUBLIC API ROUTES
// ====================================================================

// GET /api/categories — Active categories sorted by sort_order
app.get('/api/categories', async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });
    res.json(categories);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/products — Active products, optional category filter
app.get('/api/products', async (req, res) => {
  try {
    const where = { isActive: true };
    if (req.query.category_id) {
      where.categoryId = parseInt(req.query.category_id, 10);
    }
    const products = await prisma.product.findMany({
      where,
      include: { category: { select: { name: true } } },
      orderBy: { sortOrder: 'asc' },
    });
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// GET /api/catalog-settings
app.get('/api/catalog-settings', async (req, res) => {
  try {
    const settings = await prisma.catalogSetting.findMany();
    const result = {};
    settings.forEach(s => { result[s.settingKey] = s.settingValue; });
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ====================================================================
//  ADMIN: CATEGORIES
// ====================================================================
app.get('/api/admin/categories', authMiddleware, async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { products: true } } },
    });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.post('/api/admin/categories', authMiddleware, async (req, res) => {
  try {
    const { name, sortOrder } = req.body;
    if (!name) return res.status(400).json({ error: 'Nom requis' });
    const category = await prisma.category.create({
      data: { name, sortOrder: sortOrder || 0 },
    });
    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.put('/api/admin/categories/:id', authMiddleware, async (req, res) => {
  try {
    const { name, isActive, sortOrder } = req.body;
    const category = await prisma.category.update({
      where: { id: parseInt(req.params.id, 10) },
      data: {
        ...(name !== undefined && { name }),
        ...(isActive !== undefined && { isActive }),
        ...(sortOrder !== undefined && { sortOrder }),
      },
    });
    res.json(category);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.delete('/api/admin/categories/:id', authMiddleware, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const count = await prisma.product.count({ where: { categoryId: id } });
    if (count > 0) {
      return res.status(400).json({ error: `Impossible de supprimer : ${count} produits liés` });
    }
    await prisma.category.delete({ where: { id } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ====================================================================
//  ADMIN: PRODUCTS
// ====================================================================
app.get('/api/admin/products', authMiddleware, async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { category: { select: { name: true } } },
    });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.post('/api/admin/products', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    const { name, categoryId, description, sortOrder, imageUrl } = req.body;
    if (!name || !categoryId) {
      return res.status(400).json({ error: 'Nom et catégorie requis' });
    }
    let finalImageUrl = imageUrl || null;
    if (req.file) {
      finalImageUrl = await uploadFile(req.file);
    }
    const product = await prisma.product.create({
      data: {
        name,
        categoryId: parseInt(categoryId, 10),
        description: description || null,
        imageUrl: finalImageUrl,
        sortOrder: parseInt(sortOrder, 10) || 0,
      },
    });
    res.status(201).json(product);
  } catch (err) {
    console.error('Create product error:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.put('/api/admin/products/:id', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    const { name, categoryId, description, isActive, sortOrder, imageUrl } = req.body;
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (categoryId !== undefined) updateData.categoryId = parseInt(categoryId, 10);
    if (description !== undefined) updateData.description = description;
    if (isActive !== undefined) updateData.isActive = isActive === 'true' || isActive === true;
    if (sortOrder !== undefined) updateData.sortOrder = parseInt(sortOrder, 10);
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
    if (req.file) {
      updateData.imageUrl = await uploadFile(req.file);
    }
    const product = await prisma.product.update({
      where: { id: parseInt(req.params.id, 10) },
      data: updateData,
    });
    res.json(product);
  } catch (err) {
    console.error('Update product error:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.delete('/api/admin/products/:id', authMiddleware, async (req, res) => {
  try {
    await prisma.product.delete({ where: { id: parseInt(req.params.id, 10) } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ====================================================================
//  ADMIN: CATALOG SETTINGS
// ====================================================================
app.get('/api/admin/settings', authMiddleware, async (req, res) => {
  try {
    const settings = await prisma.catalogSetting.findMany();
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.put('/api/admin/settings', authMiddleware, async (req, res) => {
  try {
    const { settings } = req.body; // Array of { settingKey, settingValue }
    if (!Array.isArray(settings)) {
      return res.status(400).json({ error: 'Format invalide' });
    }
    for (const s of settings) {
      await prisma.catalogSetting.upsert({
        where: { settingKey: s.settingKey },
        update: { settingValue: s.settingValue },
        create: { settingKey: s.settingKey, settingValue: s.settingValue },
      });
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ====================================================================
//  SPA FALLBACK FOR ADMIN
// ====================================================================
app.get('/nkolo-mboka', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'index.html'));
});
app.get('/nkolo-mboka/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin', 'login.html'));
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Ch Biostech server running at http://localhost:${PORT}`);
    console.log(`🔧 Admin panel: http://localhost:${PORT}/nkolo-mboka`);
  });
}

module.exports = app;

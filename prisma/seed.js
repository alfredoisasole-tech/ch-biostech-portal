const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function cleanAndReseed() {
  console.log('🧹 Nettoyage des doublons...');

  // Delete all products first (FK constraint)
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.catalogSetting.deleteMany({});
  await prisma.admin.deleteMany({});
  console.log('✅ Tables vidées');

  // Admin
  const passwordHash = await bcrypt.hash('admin123', 12);
  await prisma.admin.create({
    data: { email: 'admin@chbiostech.cd', passwordHash },
  });
  console.log('✅ Admin recréé');

  // Categories (exactly 5)
  const categoryNames = ['Ordinateurs', 'Composants', 'Périphériques', 'Réseau', 'Logiciels'];
  const catMap = {};
  for (let i = 0; i < categoryNames.length; i++) {
    const cat = await prisma.category.create({
      data: { name: categoryNames[i], sortOrder: i + 1 },
    });
    catMap[categoryNames[i]] = cat.id;
  }
  console.log('✅ 5 catégories créées (sans doublons)');

  // Products (exactly 13)
  const products = [
    { name: 'HP EliteBook 840', category: 'Ordinateurs', description: 'Performance et élégance pour les professionnels exigeants.', imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuByF8dvgIm1chBzLt3Zl4UFb_vMOvAql4OpTO2hUCoeZSIOivyuhuSQQ7ApWiSqx7DM36tIMsFFJNIijAMabGTq_4Jr62hWkf7FVKdSCuDaUq6aw4jBBZeR1-e6MwIJbEQraXW5zf_n3U_rw464oxAaU1546MzXTMTSqi1MCy34k7FwBYRsc3k6G1xeTYPhCTsQwmidRoTL9ORAffjPb0trVNekv20YA2Tc1pwVQAZVw3wiDeOwR7cQ', sortOrder: 1 },
    { name: 'HP ProBook Business', category: 'Ordinateurs', description: 'La fiabilité au service de votre productivité quotidienne.', imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCXrgf3PZJThDb6WPwotIiWGMBCluXoqtx0s6kVcudC2491Pxsef-khJq5goaqmikx6iHycaIA0-PMsw5BPzjrQxoqtdi-8OFBAsBkvgBxNAjlGwtx0nzypM-gp9XAGoD6Aj47cXamoDlewGNeCx3MgzwTszq_4UQ1TOVE7T2zd3trMxuER7WeGkF36KL9uhEcpbr-End03VQuUiME8eA0Z3y6PER42LaZ84fP9DuRfLmYTYtrwZZb8', sortOrder: 2 },
    { name: 'Lenovo Legion 9i', category: 'Ordinateurs', description: 'Puissance extrême pour le gaming et la création intensive.', imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBsuv_jBErc9c1pHMVE9NqyvWa8c4v63EwOrIITGdtA4TApY3Ld3XB9TXzgjFFRMhRoxgxy3RhRlrbItmM2WcXW7rmf1KQVkH6uUUHzqG9buK6l9MfVlLYa0e3mi5EJkh4EDNEzyzWmsP09557LmLNLe0zubaJzIj7fVzYeo7PdC5nwB7GDjojIbL8ouXF6C0DC_fFKGKIBvQPejVSMV4O5bpnPk7TNmqDPtuV_IwFhyHT-hajT-JYp', sortOrder: 3 },
    { name: 'Dell Latitude 7440', category: 'Ordinateurs', description: "L'outil de travail robuste par excellence avec finition carbone.", imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBtsuwhhc2YxxEoCSjuNVLhyrgJWDzBz07cjHbsxnQAUItzmRziOCWtwGY-VJ-UQPkS6Fk_B5x-n4PCgw1Qt8WPhTp36pr_CJWp4Mc05GGBt5S9kM8dwQSE0jhTM1-Q1xdeVN2RAHqI8tWRlge53NLCFEzaUL5MaXqFqJOiE_LUcN5EgiWKCdev1KVK-lkurFIG4J8fGEZXMBqBxnsUl_WHye3jYu7mCNKSqUeJWaToMpV0Xui4NRAy', sortOrder: 4 },
    { name: 'Unité Centrale Pro HP', category: 'Ordinateurs', description: 'Station de travail de bureau puissante et compacte, conçue pour une productivité bureautique et multitâche fluide.', imageUrl: '/img/desktop.png', sortOrder: 5 },
    { name: 'Batterie Laptop', category: 'Composants', description: 'Batteries de remplacement haute capacité pour tous modèles de PC portables.', imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA6l-nMdnm9UXOb4NNC-FCDh2xvTrwuePNQvpm84rqSEHgDN5ZWCPGL1j1bmWEhTTajpWMQ-n5b9A-NcBFpd-zm9xLKEmVUk-MssLCHni9xNLAVH_BjkrL4k69wlxqtOa--f0h2-HJTIimWyuYtFxLNVDyK1PHR-VheB0Dt_k3k5G6Qd3cHSIEJMHW6RDT9sacP96vnzcnr2JbDDJysbqj1HC3i1IazfMWIKl0lcgj1OLdjytvcMisZ', sortOrder: 1 },
    { name: 'Clavier Laptop', category: 'Composants', description: 'Claviers de rechange AZERTY/QWERTY pour une frappe précise et durable.', imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCGOAM7I8Lxg6DBhRiHS-zhr2YEPm8AJ0kQkHRcqlJAHpgktKsZZBA4L6VOJHQQCGXNIeOy9ISY8Pgd-RWvEZVyVQ6ZyYTEnUkgPGqModBVDb4Jza9866M0DC8K4wWDkGZiWfSOo_e-KdouGx83EFxNz_5sfD6eS91xxlfGolTIpGjeLNUYTl7Nd6xycLTdH6oYhC11qDTzZ0TIGbphEp13VgQTP7Eo9eoG9VxG6AXHGumPyf46ZciD', sortOrder: 2 },
    { name: 'Souris Gaming Pro', category: 'Périphériques', description: "Capteur haute précision et ergonomie avancée pour une performance optimale.", imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCM8HBiDcFgZQSwmAgJKFvgTZfk1juncu1YBzDy_pV_jX_wGuCF9AfpIR-Bj-xumCxhePW8TDDKLFVLMjI7bPpgkaZikchEDajTtDWF0gbQsm8mfQ39J5Fz_vkLM2oECetyhdNCFPGZO_F9yin5phBQMRITudVEGdpKMNgdVq0d38QM3VFWf_lvHCaAAZNYGPida8B8QeNB07jinn88mkMtREQqRZrdkxKsgjN88VctXWj3BoEHWQvK', sortOrder: 1 },
    { name: 'Moniteur 4K UHD', category: 'Périphériques', description: "Écran haute résolution avec des couleurs vibrantes pour les professionnels de l'image.", imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBjhx54Su-hyTyRxPYMHRUGGPnyG0JNE1KkQwEbljoku879dPkYWUMWqBwtDrN55exH56p2_7b4qXtk58EsM3tLM6of0NG4TT0obmAliZsjDRa8IQK3nMzZN4NBOvmhIoQKlSpEeJ2FrynEAz9qz1iQm6hPLdetbDBeYc6PVZ2P1_HYGaKGPJWHPg7NeVxcRuq2Tudq7vTRXnyjqC6WvQgaGztp6rE_FLLTJ7TlF6L1AaxAre2XCt4t', sortOrder: 2 },
    { name: 'Routeur WiFi 6', category: 'Réseau', description: 'Vitesse ultra-rapide et couverture étendue pour tous vos appareils connectés.', imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCXn7DERTcuap6OFnWkjV03AtuMd0Iki1ymc8Gnk7fyJpZGMX6mLWJ6iND6lJBCRX3C7hVbiBuuztGPnPx7NpxcusWlPlmwz3zCMF12IVzi85HUDMNjJ0a9hzGv48pP8amURb9Vcwa2S94pAltsyqUjORqxINmQRYbwSbObUS9l5QNSi4Uq_yGs0-5pCzt-oOg4DHVZTKn1D4xNajGiR6e8cvvNITN4MLv4HLHMVO3LcqcaocKtrzGk', sortOrder: 1 },
    { name: 'Câble Ethernet CAT7', category: 'Réseau', description: 'Câblage haute performance pour une connexion stable et sans interférences.', imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCGtEgx7rlkVa4rndLhpShc6cCNuZx1kF0fKme1vrveiaJE1yKHUYTv27YaaNBSP2I4dd4q4EGF7q_eFnfaWy70CLXoeNOxTXK4brb53VLdYZp2fG2yGxrc2nHChv9R0Kf6WbqjbAImOyL2wRQ12I79RH2E0LPUrAqgIx3a_ZfRkjREgdh1RgmpkJfQ8THazbe2ZD2vmIRss-finundwLHmtepwt3nF9jCfWsMy0DA9myrbXBLx8VDb', sortOrder: 2 },
    { name: 'Kaspersky Antivirus', category: 'Logiciels', description: 'Protection complète contre les cybermenaces et les logiciels malveillants.', imageUrl: '/img/antivirus.png', sortOrder: 1 },
    { name: 'Microsoft Office 2024', category: 'Logiciels', description: 'La suite bureautique incontournable pour booster votre productivité.', imageUrl: '/img/office.png', sortOrder: 2 },
  ];

  for (const prod of products) {
    const { category, ...data } = prod;
    await prisma.product.create({ data: { ...data, categoryId: catMap[category] } });
  }
  console.log('✅ 13 produits créés (sans doublons)');

  // Settings
  await prisma.catalogSetting.createMany({
    data: [
      { settingKey: 'catalog_title', settingValue: 'Notre Catalogue' },
      { settingKey: 'catalog_subtitle', settingValue: 'Découvrez notre sélection de matériel informatique de qualité professionnelle' },
      { settingKey: 'catalog_intro', settingValue: 'Ch Biostech vous propose une gamme complète de produits informatiques soigneusement sélectionnés pour répondre aux besoins des professionnels et des particuliers à Kinshasa.' },
    ],
  });
  console.log('✅ Paramètres créés');
  console.log('🎉 Base de données nettoyée et re-peuplée sans doublons !');
}

cleanAndReseed()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

export const COMPANY = {
  name: 'Prem Textiles International',
  descriptor: 'Mfrs. & Exporters of Home Furnishings · Since 1977',
  footerDescriptor: 'Prem Textiles International — Mfrs. & Exporters of Home Furnishings, Since 1977',
  email: 'info@premtextile.com',
  phones: ['+91 4324 231986', '+91 4324 232232'],
  copyright: '© Copyright 2026 Prem Textiles. All Rights Reserved',
};

export const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'products', label: 'Products' },
  { id: 'infrastructure', label: 'Infrastructure' },
  { id: 'clientele', label: 'Clientele' },
  { id: 'csr', label: 'CSR' },
  { id: 'careers', label: 'Careers' },
  { id: 'contact', label: 'Contact' },
];

export const PRODUCTS = [
  {
    id: 'table-linens',
    num: '01',
    name: 'Table Linens',
    meta: 'Home Dining',
    items: ['Tablecloths', 'Runners', 'Napkins', 'Placemats'],
    image: '/images/linen-stack.jpg',
    alt: 'A neat stack of softly coloured home linens',
    width: 801,
    height: 1200,
  },
  {
    id: 'kitchen-linens',
    num: '02',
    name: 'Kitchen Linens',
    meta: 'Kitchen Essentials',
    items: ['Towels', 'Aprons', 'Oven Mitts', 'Pot Holders'],
    image: '/images/site/kitchen-linen.jpg',
    alt: 'Patterned kitchen towels hanging in a warm kitchen',
    width: 900,
    height: 900,
  },
  {
    id: 'living',
    num: '03',
    name: 'Living',
    meta: 'Living Spaces',
    items: ['Cushion Covers', 'Throws', 'Decorative Linens'],
    image: '/images/site/living.jpg',
    alt: 'Embroidered cushions arranged on a living room sofa',
    width: 900,
    height: 900,
  },
  {
    id: 'bed-linens',
    num: '04',
    name: 'Bed Linens',
    meta: 'Bedroom Comfort',
    items: ['Duvet Covers', 'Flat Sheets', 'Pillow Shams', 'Decoratives'],
    image: '/images/site/bed-linen.jpg',
    alt: 'A quilted white bed linen set in a green bedroom',
    width: 1000,
    height: 561,
  },
  {
    id: 'outdoors',
    num: '05',
    name: 'Outdoors',
    meta: 'Outdoor Living',
    items: ['Outdoor Cushions', 'Patio Throws', 'Picnic Linen'],
    image: '/images/site/outdoors.jpg',
    alt: 'An open living space opening onto a planted outdoor patio',
    width: 1000,
    height: 680,
  },
  {
    id: 'sustainable-products',
    num: '06',
    name: 'Sustainable Products',
    meta: 'Responsible Textiles',
    items: ['Organic Cotton', 'Recycled Cotton', 'Eco Dyed Linen'],
    image: '/images/raw-fibre.jpg',
    alt: 'Close-up of a naturally coloured woven fibre',
    width: 800,
    height: 1200,
  },
  {
    id: 'kids-pets',
    num: '07',
    name: 'Kids & Pets',
    meta: 'Family Living',
    items: ['Kids Bedding', 'Play Mats', 'Pet Throws'],
    image: '/images/site/kids-pets.jpg',
    alt: 'A calm, plant-filled family corner with soft furnishings',
    width: 675,
    height: 1200,
  },
  {
    id: 'bags',
    num: '08',
    name: 'Bags',
    meta: 'Carry & Storage',
    items: ['Tote Bags', 'Laundry Bags', 'Storage Bags'],
    indexCard: true,
  },
];

export const MARKETS = [
  ['US', 'United States'],
  ['FR', 'France'],
  ['ES', 'Spain'],
  ['RO', 'Romania'],
  ['PL', 'Poland'],
  ['PT', 'Portugal'],
  ['IT', 'Italy'],
  ['BE', 'Belgium'],
  ['AU', 'Australia'],
  ['NZ', 'New Zealand'],
  ['NL', 'Netherlands'],
  ['DE', 'Germany'],
  ['UK', 'United Kingdom'],
  ['JP', 'Japan'],
  ['SE', 'Sweden'],
];

export const INFRA_METRICS = [
  { value: '100,000', unit: 'm / month', label: 'Weaving', note: 'Itema (Italy) weaving machines' },
  { value: '100,000', unit: 'kg / month', label: 'Fabric Dyeing', note: 'Menzel CBR & CDR' },
  { value: '100,000', unit: 'Kgs / month', label: 'Yarn Dyeing', note: 'Consistent quality and vibrant colour' },
  { value: '18', unit: 'heads', label: 'Embroidery', note: 'Tajima and Barudan machines' },
  { value: '3,50,000', unit: 'm / month', label: 'Printing', note: 'Rotary, digital and multi-head' },
  { value: '400', unit: 'machines', label: 'Sewing', note: '15,00,000 pieces every month' },
];

export const INFRA_SHOTS = [
  { no: '02', label: 'Spinning', src: '/images/site/spinning.jpg', alt: 'Rows of spinning bobbins and yarn creels on the spinning floor' },
  { no: '03', label: 'Weaving', src: '/images/site/weaving.jpg', alt: 'A long row of weaving machines in production' },
  { no: '07', label: 'Printing', src: '/images/site/printing.jpg', alt: 'Fabric moving through a rotary printing range' },
  { no: '09', label: 'Sewing', src: '/images/site/sewing.jpg', alt: 'Sewing operators at work in the stitching unit' },
];

export const INFRA_STAGES = [
  {
    no: '01',
    stage: 'Designing',
    text: 'Our designing team, supported by in-house design team, blends creativity with strong market insight to develop innovative patterns, colors, and textures that align with global textile trends and specific customer requirements.',
  },
  {
    no: '02',
    stage: 'Spinning',
    text: 'With advanced procure-spinning technology, we produce premium and durable outputs that support seamless downstream processes. Our operations ensure high precision, uniformity, strength, and consistency in every batch, backed by strict quality control, modern machinery, and adherence to international standards.',
  },
  {
    no: '03',
    stage: 'Weaving',
    text: 'Our weaving unit produces 100,000 meters per month using advanced Itema (Italy) weaving machines, ensuring consistent quality, high efficiency, and reliable production for global textile needs.',
  },
  {
    no: '04',
    stage: 'Fabric Dyeing',
    text: 'Fabric dyeing matches yarn dyeing capacity with 100,000 kg processed monthly, powered by the Menzel CBR & CDR ensuring superior uniformity and consistent quality.',
  },
  {
    no: '05',
    stage: 'Yarn Dyeing',
    text: 'Our yarn dyeing processes handle 100,000 Kgs monthly, ensuring consistent quality and vibrant colors for diverse textile needs.',
  },
  {
    no: '06',
    stage: 'Embroidery',
    text: 'Embroidery is executed across 18 heads using advanced Tajima and Barudan machines, ensuring intricate detailing, uniform quality, and precision craftsmanship.',
  },
  {
    no: '07',
    stage: 'Printing',
    text: 'Printing capabilities cover 3,50,000 meters per month, powered by Stormac & Laxmi rotary printing, Epson digital printing, and M&R multi-head machines, delivering detailed patterns that enhance fabric appeal and functionality.',
  },
  {
    no: '08',
    stage: 'Cutting',
    text: 'With skilled operators and modern lay and manual cutting systems, we achieve consistent sizing, sharp detailing, and efficient material usage, ensuring precision and supporting high-volume production demands.',
  },
  {
    no: '09',
    stage: 'Sewing',
    text: 'Our sewing division, equipped with 400 machines, produces 15,00,000 pieces every month, reflecting our commitment to speed, accuracy, and superior product finishing.',
  },
  {
    no: '10',
    stage: 'Checking',
    text: 'Our Checking team focuses on precision, finishing, and defect-free output, ensuring every fabric and garment aligns with customer expectations and quality benchmarks.',
  },
  {
    no: '11',
    stage: 'Packing',
    text: 'With precise folding, labeling, and sealing, our packing team delivers export-ready packaging, maintaining product quality and presentation.',
  },
  {
    no: '12',
    stage: 'Ware-housing',
    text: 'Our warehousing facility offers organized storage and efficient material handling, ensuring smooth inventory flow and timely dispatch.',
  },
];

export const CERTIFICATIONS = [
  { src: '/images/site/cert-1.jpg', alt: 'SA 8000 accreditation and ABS Quality Evaluations management system certification mark' },
  { src: '/images/site/cert-2.png', alt: 'Organic 100 Content Standard mark' },
  { src: '/images/site/cert-3.png', alt: 'Global Organic Textile Standard (GOTS) mark' },
  { src: '/images/site/cert-4.png', alt: 'ISO 14001 environmental management system mark' },
  { src: '/images/site/cert-5.png', alt: 'ISO 9001:2015 mark' },
  { src: '/images/site/cert-6.jpg', alt: 'Global Security Verification mark' },
  { src: '/images/site/cert-7.jpg', alt: 'Global Recycled Standard mark' },
  { src: '/images/site/cert-8.jpg', alt: 'ICS mark' },
];

export const CSR_PILLARS = [
  'Spreading Health & Awareness',
  'Green Initiatives & Community Support',
  'Eco-Friendly Solutions',
];

export const OFFICES = [
  {
    label: 'Head Office — Unit 1',
    lines: ['#32, Ramakrishnapuram East,', 'Karur – 639 001, India'],
  },
  {
    label: 'Unit 2',
    lines: ['B5, C-17 Thalapatty, Manalmedu,', 'Karur (Tk), Karur – 639 003, India'],
  },
];

export const ENQUIRY_TYPES = [
  'Product Enquiry',
  'Export / Bulk Order',
  'Private Label',
  'Factory Visit',
  'Career Enquiry',
  'General Enquiry',
];


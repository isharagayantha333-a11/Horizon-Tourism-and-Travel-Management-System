const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/pages/LandingPage.jsx');
let content = fs.readFileSync(filePath, 'utf8');

// Convert specific blue (#3498db) styling inline/css to modern black
content = content.replace(/#3498db/g, '#111827');

// Convert soft background to crisp neutral
content = content.replace(/#fcfdfe/g, '#ffffff');

// Adjust hero section gradient to dark greys
content = content.replace(
  /135deg, rgba\(15, 23, 42, 0\.8\), rgba\(79, 70, 229, 0\.4\)/g,
  '135deg, rgba(15, 15, 15, 0.8), rgba(45, 45, 45, 0.5)'
);

// Adjust hero shadows/hovers to neutral
content = content.replace(/rgba\(79, 70, 229,/g, 'rgba(17, 24, 39,');
content = content.replace(/#4f46e5/g, '#000000');

// Inject minimal primary button override at top of styles
content = content.replace(
  '.landing-page {',
  '.landing-page {\\n}\\n.btn-primary {\\n  background: #111827 !important;\\n  color: #fff !important;\\n}\\n.btn-primary:hover {\\n  background: #374151 !important;\\n}\\n.landing-page {'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Update complete.');

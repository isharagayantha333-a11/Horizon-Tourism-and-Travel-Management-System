const fs = require('fs');
const path = require('path');

const filePath = path.join('c:\\Users\\USER\\Desktop\\Horizon  travel and tourism management system\\frontend\\src\\pages\\LandingPage.jsx');
let content = fs.readFileSync(filePath, 'utf8');

// Replace dark accents with vibrant sky blue / ocean colors
content = content.replace(/#111827/g, '#0284c7'); // Vibrant sky blue
content = content.replace(/#1a1a1a/g, '#0ea5e9'); // Brighter sky blue
content = content.replace(/#000000/g, '#eab308'); // Yellow/Gold for subtle accents
content = content.replace(/rgba\(17, 24, 39,/g, 'rgba(2, 132, 199,'); 

// Replace slate blacks (#0f172a) mostly used in headers/footer with a beautiful deep ocean blue (#0369a1)
content = content.replace(/#0f172a/g, '#0369a1');

// Replace dark Hero gradient with a gorgeous tropical Ocean-to-Emerald gradient
content = content.replace(
  /135deg, rgba\(15, 15, 15, 0\.8\), rgba\(45, 45, 45, 0\.5\)/g,
  '135deg, rgba(14, 165, 233, 0.8), rgba(16, 185, 129, 0.6)'
);

// Inject vibrant gradients into primary buttons
content = content.replace(
  'background: #111827 !important;',
  'background: linear-gradient(135deg, #0ea5e9, #14b8a6) !important; border: none !important; box-shadow: 0 8px 20px rgba(14, 165, 233, 0.4) !important;'
);
content = content.replace(
  'background: #374151 !important;',
  'background: linear-gradient(135deg, #0284c7, #0d9488) !important; box-shadow: 0 12px 25px rgba(14, 165, 233, 0.5) !important; transform: translateY(-3px) !important;'
);

// Specifically ensure the 'view-all-btn' has the vibrant blue
content = content.replace(/2px solid #111827/g, '2px solid #0284c7');

fs.writeFileSync(filePath, content, 'utf8');
console.log('Update complete.');

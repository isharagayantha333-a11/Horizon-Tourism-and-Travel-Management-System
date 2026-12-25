const fs = require('fs');
const path = require('path');

const filePath = 'c:\\Users\\USER\\Desktop\\Horizon  travel and tourism management system\\frontend\\src\\pages\\LandingPage.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// The gradient is currently very thick and obscures the image.
// We will replace it with a clean, subtle vignette-style gradient
// that lets the white text pop but keeps the center of the image beautiful and bright.
content = content.replace(
  /linear-gradient\(135deg, rgba\(30, 58, 138, 0\.85\), rgba\(59, 130, 246, 0\.65\)\)/g,
  'linear-gradient(to bottom, rgba(15, 23, 42, 0.5) 0%, rgba(15, 23, 42, 0) 50%, rgba(15, 23, 42, 0.3) 100%)'
);

fs.writeFileSync(filePath, content, 'utf8');
console.log('Update complete.');

const fs = require('fs');
const path = require('path');

const filePath = 'c:\\Users\\USER\\Desktop\\Horizon  travel and tourism management system\\frontend\\src\\pages\\LandingPage.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Replace vibrant colors with strict Blue and White
content = content.replace(/#0284c7/g, '#2563eb'); // True Blue
content = content.replace(/#0ea5e9/g, '#3b82f6'); // Light Blue
content = content.replace(/#eab308/g, '#93c5fd'); // Very light blue instead of yellow
content = content.replace(/rgba\(2, 132, 199,/g, 'rgba(37, 99, 235,'); // True Blue rgba
content = content.replace(/#0369a1/g, '#1e3a8a'); // Navy Blue for headers
content = content.replace(/#1a2a3a/g, '#1e3a8a'); // Deep navy instead of dark grey
content = content.replace(/#666/g, '#475569'); // Cooler slate grey text for readability
content = content.replace(/rgba\(14, 165, 233,/g, 'rgba(59, 130, 246,');

// Fix Hero gradient to be strictly blue
content = content.replace(
  /135deg, rgba\(14, 165, 233, 0\.8\), rgba\(16, 185, 129, 0\.6\)/g,
  '135deg, rgba(30, 58, 138, 0.85), rgba(59, 130, 246, 0.65)'
);

// Fix button gradients to be purely blue (No emerald/teal)
content = content.replace(/linear-gradient\(135deg, #3b82f6, #14b8a6\)/g, 'linear-gradient(135deg, #3b82f6, #2563eb)');
content = content.replace(/linear-gradient\(135deg, #2563eb, #0d9488\)/g, 'linear-gradient(135deg, #2563eb, #1d4ed8)');

// Catch-all specific teal/greens if any missed
content = content.replace(/#14b8a6/g, '#2563eb'); 
content = content.replace(/#0d9488/g, '#1d4ed8');
content = content.replace(/#2ecc71/g, '#2563eb'); // Available indicator -> Blue instead of green
content = content.replace(/#e74c3c/g, '#94a3b8'); // Booked indicator -> Slate instead of red
content = content.replace(/#27ae60/g, '#3b82f6'); // Checkmarks -> Blue

// Adjust Star Ratings to match Blue & White
content = content.replace(/#f1c40f/g, '#3b82f6'); // Blue stars
content = content.replace(/#ddd/g, '#e0e7ff'); // Empty stars very light blue
content = content.replace(/#856404/g, '#1e40af'); // Rating text color
content = content.replace(/#fff9e6/g, '#f0fdf4'); // Wait, f0fdf4 is green. Let's make it #eff6ff
content = content.replace(/#f0fdf4/g, '#eff6ff'); 
content = content.replace(/#f1f5f9/g, '#eff6ff');

fs.writeFileSync(filePath, content, 'utf8');
console.log('Update complete.');

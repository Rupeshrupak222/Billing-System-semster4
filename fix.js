const fs = require('fs');
const path = require('path');

const filePath = path.join('e:', 'Billing System', 'Billing-Adyapan', 'frontend', 'src', 'pages', 'customers', 'components', 'CustomerFormModal.tsx');
let content = fs.readFileSync(filePath, 'utf8');

console.log("=== Current file content ===");
console.log(content);
console.log("=== END ===");

const PDFDocument = require('pdfkit');
const fs = require('fs');
const doc = new PDFDocument();
const stream = fs.createWriteStream('dummy2.pdf');
doc.pipe(stream);
doc.text('This is a test document explaining how the newest AI models are changing the landscape.');
doc.end();
stream.on('finish', () => {
  console.log('PDF created');
});

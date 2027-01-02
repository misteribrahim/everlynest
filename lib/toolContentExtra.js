// Extra original guide content for priority tool pages: practical steps,
// real use cases and honest limitations, shown under each tool.
export const extraGuides = {
  'merge-pdf': {
    steps: [
      'Select two or more PDF files. They are combined in the order you select them, so pick them in reading order — for example CV first, then certificates.',
      'Check the file list shown under the picker. If the order is wrong, select the files again in the correct order.',
      'Click "Merge PDFs" and your single combined file downloads as merged.pdf. Open it once to confirm every page is present before you send it.',
    ],
    uses: [
      'Job and university applications: one tidy PDF containing your CV, degree, transcripts and ID instead of five separate attachments that portals often reject.',
      'Invoices and receipts: combine a month of bills into one file for your records or your accountant.',
      'Scanned paperwork: merge pages scanned one by one on a phone into a single document that is easy to email or share on WhatsApp.',
    ],
    tips: 'Merging copies pages exactly as they are, so text stays selectable and quality does not drop. Password-protected PDFs cannot be merged until the password is removed by whoever set it. Very large files are limited by your device memory, because everything happens in your browser and nothing is uploaded.',
    faqs: [
      ['In what order are my PDFs merged?', 'In the order you select them. The file list under the picker shows that order, and the pages of each file follow one after another in the merged document. If the order is wrong, simply select the files again in the right sequence.'],
      ['Is there a limit on how many PDFs I can merge?', 'There is no account, watermark or artificial limit. Because merging runs on your own device, the practical limit is your phone or computer memory — most everyday documents merge in seconds.'],
      ['Will merging reduce the quality of my PDFs?', 'No. Pages are copied into the new file without re-rendering, so text remains selectable and images keep their original quality.'],
      ['Can I merge a password-protected PDF?', 'A PDF that needs a password to open cannot be merged here. Ask the sender for an unprotected copy, or remove the password with a tool you are authorised to use, then merge as normal.'],
    ],
  },
  'jpg-to-pdf': {
    steps: [
      'Select one or more JPG or PNG images — for example clear phone photos of your ID card, certificates or handwritten pages. They appear in the PDF in the order you select them.',
      'Check the file list, then click "Create PDF". Each image becomes one full page of the PDF.',
      'Download images.pdf and open it to check every page is readable and the right way up before submitting it.',
    ],
    uses: [
      'Document submission: job, university, visa and government portals usually ask for PDF, not loose photos — this turns phone photos into one professional file.',
      'Assignments: photograph handwritten pages in order and send a single PDF your teacher can open anywhere.',
      'Records: keep receipts, warranty cards and signed forms together as one file instead of scattered images.',
    ],
    tips: 'For the sharpest result, photograph documents flat, in good light, filling the frame. Sideways photos stay sideways in the PDF, so rotate the image first if needed. If the finished PDF is too large for a portal, compress the images first with our Image Compressor, then convert.',
    faqs: [
      ['Which image formats can I convert to PDF?', 'JPG and PNG images. You can mix both in one PDF, and each image becomes one page, in the order you selected them.'],
      ['Can I put several photos into one PDF?', 'Yes — select as many images as you need and they are combined into a single PDF, which is exactly what most application portals want.'],
      ['Will my photos be uploaded anywhere?', 'No. The PDF is built entirely in your browser. Your ID scans, certificates and personal photos never leave your device.'],
      ['Why is my PDF file large, and how do I make it smaller?', 'The PDF keeps your images at their original quality, so large phone photos make a large PDF. Compress the images first with the EverNest Image Compressor, then convert the smaller images to PDF.'],
    ],
  },
  'compress-image': {
    steps: [
      'Set the quality slider first — around 70% is a good balance for most photos. Lower quality means a smaller file; higher quality keeps more detail.',
      'Select your JPG or PNG image. Compression runs immediately and shows the original size next to the compressed size in KB.',
      'Check the preview looks sharp enough, then click "Download compressed image". To try a different quality, change the slider and select the image again.',
    ],
    uses: [
      'Online forms with size limits: passport, visa, job and university portals often reject photos over a few hundred KB — compress to fit without resizing.',
      'Websites and shops: smaller product photos load faster for visitors on mobile data and help pages feel snappy.',
      'Email and WhatsApp: send clear photos that upload quickly and use less of everyone\'s data.',
    ],
    tips: 'Dimensions stay exactly the same; only the file data is optimised, and the download is a JPG, which gives the best size reduction for photographs. For logos or screenshots with sharp text, compare the preview carefully — if edges look fuzzy, raise the quality and try again. One image is compressed at a time, entirely on your device.',
    faqs: [
      ['What quality setting should I choose?', 'Start at 70%. Most phone photos shrink by half or more with little visible difference. Use 80-85% for portfolio or print images, and 50-60% when a form has a strict KB limit and the photo only needs to be recognisable.'],
      ['Does compressing change my image dimensions?', 'No. Width and height stay exactly the same; the file simply takes up less space. That is why compressed photos still fill the same space on a website or form.'],
      ['Can I compress a PNG with a transparent background?', 'You can select a PNG, but the compressed download is a JPG, and JPG does not support transparency. For logos that need a transparent background, keep the original PNG instead.'],
      ['Why did changing the slider not change my result?', 'Compression runs when you select the image, using the slider value at that moment. Set the quality first, then select the image again to recompress at the new setting.'],
    ],
  },
  'qr-code-generator': {
    steps: [
      'Type or paste what the code should contain — a full link starting with https://, plain text, a phone number, or Wi-Fi details.',
      'Click "Generate QR Code" and check the preview. Always test the code with your own phone camera before printing or sharing it.',
      'Click "Download PNG" to save the code, then place it on your poster, menu, card, packaging or social post.',
    ],
    uses: [
      'Small businesses: a counter QR code linking to your menu, price list, reviews page, WhatsApp or payment details.',
      'Events and classrooms: posters and handouts that open the registration form, slides or feedback survey with one scan.',
      'Everyday sharing: Wi-Fi access for guests, your portfolio or CV link on a business card, or a location pin for an invitation.',
    ],
    tips: 'These are static QR codes: the link or text is stored inside the code itself, so it never expires and keeps working without any account or subscription. That also means the destination cannot be changed later — double-check the link before printing. Keep a quiet white border around the code and print it large enough to scan from a comfortable distance.',
    faqs: [
      ['Do QR codes made here expire?', 'No. The code stores your link or text directly, so it keeps working indefinitely with no account, subscription or tracking redirect in between.'],
      ['Can I make a QR code for Wi-Fi?', 'Yes. Enter the Wi-Fi details in the standard format WIFI:T:WPA;S:YourNetworkName;P:YourPassword;; and most phone cameras will offer to join the network when the code is scanned. Test it with your own phone first.'],
      ['Can I change where my QR code points later?', 'Not with a static code — the destination is baked into the pattern. If the link might change, point the code at a page you control and update that page instead, or generate a fresh code.'],
      ['Why will my printed QR code not scan?', 'The usual causes are printing it too small, low contrast, or cropping the white border around it. Print larger, keep it black on white, and test the printed copy with a phone before distributing it.'],
    ],
  },
  'pdf-to-word': {
    steps: [
      'Select your PDF file. Conversion starts immediately and extracts the document\'s text page by page.',
      'Your editable Word document downloads automatically as a .doc file with the same name as your PDF.',
      'Open it in Microsoft Word, Google Docs or LibreOffice, then tidy headings, spacing and tables before you reuse the text.',
    ],
    uses: [
      'Updating old documents: turn an old CV, cover letter or report back into editable text instead of retyping it.',
      'Reusing content: lift the text from a PDF brochure, assignment or article into a document you can edit and quote from.',
      'Accessibility and study: editable text is easier to enlarge, search, annotate and read aloud than a locked PDF page.',
    ],
    tips: 'Honestly: this converter extracts text, it does not recreate the original layout. Tables, columns, images and exact formatting are not preserved, so expect to reformat. It also cannot read scanned image PDFs, because those pages are pictures with no text layer — if the result is empty, the PDF is likely a scan and needs OCR software instead.',
    faqs: [
      ['Will my Word document look exactly like the PDF?', 'No. The text is extracted in reading order, but layout, tables, columns and images are not recreated. It is best for getting editable text quickly, then reformatting in Word or Google Docs.'],
      ['Why did my converted document come out empty?', 'Your PDF is probably a scanned image, so it contains pictures of pages rather than real text, and there is nothing to extract. A PDF with selectable text converts correctly; scans need OCR (optical character recognition) first.'],
      ['Which programs open the downloaded file?', 'The result is a .doc file that opens in Microsoft Word, Google Docs and LibreOffice. From there you can save it as .docx if you prefer.'],
      ['Is my PDF uploaded to a server?', 'No. Text extraction happens entirely in your browser, so contracts, CVs and personal documents never leave your device.'],
    ],
  },
  'word-counter': {
    steps: [
      'Paste your essay, assignment, article or any text into the box above — or type directly into it.',
      'Read the live count: words, characters with spaces, characters without spaces, sentences, paragraphs, reading time and speaking time update as you edit.',
      'Trim or expand your text until it fits your word or character limit, then copy it back into your document. Nothing is uploaded at any point.',
    ],
    uses: [
      'Essays and assignments: check a 250, 500 or 1,000-word limit before submitting, and see exactly how many words to cut or add.',
      'Social media and applications: fit captions, bios, cover letters and form answers inside strict character limits, with or without spaces.',
      'Speeches and presentations: use speaking time (about 130 words per minute) to check a talk fits its slot before you present.',
      'Articles and SEO writing: hit a target article length and keep paragraphs and sentences balanced for easy reading.',
    ],
    tips: 'Counts match Microsoft Word and Google Docs in almost all cases: words are separated by spaces and line breaks, hyphenated words count as one, and numbers count as words. If a limit says characters, check whether it includes spaces — this counter shows both. For a PDF or Word file, copy the text and paste it here; to count a PDF, first extract its text with our PDF to Text tool.',
    faqs: [
      ['What is the difference between characters with and without spaces?', 'Characters with spaces counts every letter, number, punctuation mark and space. Characters without spaces counts only the visible characters. Forms and platforms differ, so check which one your limit uses — both are shown here.'],
      ['How many words is a 500-word essay in pages?', 'About one single-spaced page, or two double-spaced pages, at typical 12pt font. A 1,000-word essay is roughly two single-spaced pages.'],
      ['Can I count words on my phone?', 'Yes. The counter works in any phone or tablet browser with no app and no sign-up — paste your text and the count appears instantly.'],
      ['Does the counter work for other languages?', 'Yes. Any text separated by spaces — English, Urdu (Roman), Hindi, Arabic-script text pasted as words, Spanish, French and more — is counted the same way, and character counts work for every script.'],
    ],
  },
};

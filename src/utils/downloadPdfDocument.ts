import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { patchGetComputedStyle, sanitizeDocumentForCanvas } from './colorSanitizer';
import { LOGO_PONDOK_DUTA_BASE64 } from '../assets/logoBase64';

export interface DownloadPdfOptions {
  element: HTMLElement;
  fileName: string;
  pdfTitle?: string;
  footerText?: string;
  hideFooter?: boolean;
  margin?: number;
  format?: 'a4' | 'f4' | [number, number];
}

interface KeepTogetherRatioBox {
  topRatio: number;
  bottomRatio: number;
  isSignature: boolean;
}

interface RenderedPdfPageSlice {
  imgData: string;
  offsetX: number;
  offsetY: number;
  renderW: number;
  renderH: number;
}

/**
 * Memotong sebuah canvas halaman panjang menjadi beberapa potongan halaman F4 dengan lebar 100% penuh
 * (tanpa mengecilkan lebar halaman) serta menjaga agar baris tabel (tr) dan blok tanda tangan tidak terpotong.
 */
function sliceCanvasToFullWidthPages(
  canvas: HTMLCanvasElement,
  keepTogetherRatios: KeepTogetherRatioBox[],
  printableWidth: number,
  printableHeight: number,
  margin: number,
  scale: number,
  jpegQuality: number,
  imageFormat: 'png' | 'jpeg' = 'png'
): RenderedPdfPageSlice[] {
  const results: RenderedPdfPageSlice[] = [];
  const pxPerMm = canvas.width / printableWidth;
  const pageHeightPx = Math.floor(printableHeight * pxPerMm);
  const keepBoxes = keepTogetherRatios.map((item) => ({
    topPx: Math.floor(item.topRatio * canvas.height),
    bottomPx: Math.ceil(item.bottomRatio * canvas.height),
    isSignature: item.isSignature
  }));

  const slices: Array<{ startY: number; endY: number }> = [];
  let sourceY = 0;
  const padPx = Math.round(4 * scale);

  while (sourceY < canvas.height - 4) {
    let targetEndY = sourceY + pageHeightPx;
    if (targetEndY >= canvas.height) {
      slices.push({ startY: sourceY, endY: canvas.height });
      break;
    }

    // Periksa apakah garis potong targetEndY membelah blok tanda tangan atau baris tabel
    const straddling = keepBoxes.filter(
      (box) =>
        box.topPx < targetEndY &&
        box.bottomPx > targetEndY &&
        box.topPx > sourceY + Math.floor(pageHeightPx * 0.15) &&
        box.bottomPx - box.topPx <= Math.floor(pageHeightPx * 0.85)
    );

    if (straddling.length > 0) {
      const highestTopPx = Math.min(...straddling.map((b) => b.topPx));
      targetEndY = Math.max(sourceY + Math.floor(pageHeightPx * 0.15), highestTopPx - padPx);
    }

    slices.push({ startY: sourceY, endY: targetEndY });
    sourceY = targetEndY;
  }

  for (let i = 0; i < slices.length; i++) {
    const { startY, endY } = slices[i];
    const currentSliceHeightPx = endY - startY;
    if (currentSliceHeightPx <= 0) continue;
    const sliceHeightMm = currentSliceHeightPx / pxPerMm;

    const sliceCanvas = document.createElement('canvas');
    sliceCanvas.width = canvas.width;
    sliceCanvas.height = currentSliceHeightPx;
    const sliceCtx = sliceCanvas.getContext('2d');
    if (sliceCtx) {
      sliceCtx.imageSmoothingEnabled = true;
      sliceCtx.imageSmoothingQuality = 'high';
      sliceCtx.fillStyle = '#ffffff';
      sliceCtx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      sliceCtx.drawImage(
        canvas,
        0,
        startY,
        canvas.width,
        currentSliceHeightPx,
        0,
        0,
        canvas.width,
        currentSliceHeightPx
      );
      results.push({
        imgData: imageFormat === 'png'
          ? sliceCanvas.toDataURL('image/png')
          : sliceCanvas.toDataURL('image/jpeg', jpegQuality),
        offsetX: margin,
        offsetY: margin,
        renderW: printableWidth,
        renderH: sliceHeightMm
      });
    }
  }

  return results;
}

function resolveSafeCanvasScale(targetScale: number, elHeight: number, elWidth = 794): number {
  const safeHeightScale = elHeight > 0 ? Math.floor((14500 / elHeight) * 10) / 10 : targetScale;
  const maxAreaScale = elHeight > 0 && elWidth > 0
    ? Math.floor((Math.sqrt(180_000_000 / (elHeight * elWidth))) * 10) / 10
    : targetScale;
  return Math.max(2.2, Math.min(targetScale, safeHeightScale, maxAreaScale));
}

/**
 * Mengonversi elemen DOM dokumen ke file PDF resmi berstandar F4 (Folio 215 x 330 mm) dan langsung mengunduhnya.
 * Standar F4 memberikan keleluasaan vertikal (tinggi 330mm vs 297mm A4) dan menjaga seluruh halaman 100% seragam.
 */
async function buildPdfAndCanvasFromElement({
  element,
  fileName,
  pdfTitle,
  footerText,
  hideFooter = false,
  margin = 10,
  format = 'f4',
  scale = 3.5,
  jpegQuality = 0.98,
  imageFormat = 'png'
}: DownloadPdfOptions & { scale?: number; jpegQuality?: number; imageFormat?: 'png' | 'jpeg' }): Promise<{
  pdf: jsPDF;
  primaryCanvas: HTMLCanvasElement;
  cleanFileName: string;
}> {
  // 1. Pastikan aturan CSS perbaikan FontMetrics html2canvas terpasang di window.document utama
  let mainDocFontFixStyle: HTMLStyleElement | null = null;
  if (typeof document !== 'undefined' && document.head) {
    mainDocFontFixStyle = document.createElement('style');
    mainDocFontFixStyle.setAttribute('data-h2c-fontmetrics-fix', 'true');
    mainDocFontFixStyle.textContent = `
      body > div[style*="visibility: hidden"] > img,
      img[width="1"][height="1"] {
        display: inline !important;
        vertical-align: baseline !important;
        max-width: none !important;
        width: 1px !important;
        height: 1px !important;
        margin: 0 !important;
        padding: 0 !important;
      }
    `;
    document.head.appendChild(mainDocFontFixStyle);
  }

  // 2. Tunggu font Plus Jakarta Sans selesai di-load
  if (document.fonts) {
    try {
      await Promise.allSettled([
        document.fonts.load('12px "Plus Jakarta Sans"'),
        document.fonts.load('bold 14px "Plus Jakarta Sans"'),
        document.fonts.ready
      ]);
    } catch {
      // Lanjut tanpa jeda
    }
  }

  // Kertas standar F4 (Folio) 215mm x 330mm sesuai standar administrasi sekolah
  const pageFormat = format === 'a4' ? [215, 330] : Array.isArray(format) ? format : [215, 330];
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: pageFormat,
    compress: true
  });

  if (pdfTitle) {
    pdf.setProperties({
      title: pdfTitle,
      subject: 'Dokumen Resmi SPMB SMPIT Pondok Duta (Kertas F4)',
      author: 'Panitia SPMB SMPIT Pondok Duta',
      creator: 'Sistem SPMB SMPIT Pondok Duta'
    });
  }

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const printableWidth = pageWidth - margin * 2;
  // Sisihkan ruang 8mm di bagian bawah halaman jika menggunakan footer
  const printableHeight = pageHeight - margin * 2 - (hideFooter ? 0 : 8);
  const defaultFooter =
    footerText ||
    `Dokumen resmi SPMB SMPIT Pondok Duta. Diterbitkan digital & sah terverifikasi pada ${new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })}.`;

  // Cek apakah elemen memiliki halaman terstruktur eksplisit (.a4-page-slice)
  const structuredPages = Array.from(element.querySelectorAll<HTMLElement>('.a4-page-slice'));
  let primaryCanvas: HTMLCanvasElement | null = null;

  const pdfImageType = imageFormat === 'png' ? 'PNG' : 'JPEG';

  if (structuredPages.length > 0) {
    const allRenderedPages: RenderedPdfPageSlice[] = [];

    for (let pIdx = 0; pIdx < structuredPages.length; pIdx++) {
      const pageEl = structuredPages[pIdx];
      const isFlowSlice = pageEl.getAttribute('data-pdf-flow') === 'true';
      const keepTogetherRatios: KeepTogetherRatioBox[] = [];
      const approxHeight = Math.max(pageEl.scrollHeight || 0, pageEl.offsetHeight || 0, 1100);
      const sliceScale = resolveSafeCanvasScale(scale, approxHeight, 794);

      const pageCanvas = await html2canvas(pageEl, {
        scale: sliceScale,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        logging: false,
        imageTimeout: 6000,
        windowWidth: 1024,
        scrollX: 0,
        scrollY: 0,
        onclone: async (clonedDoc, clonedTarget) => {
          await prepareClonedDocument(clonedDoc, clonedTarget);
          if (clonedTarget) {
            const rootRect = clonedTarget.getBoundingClientRect();
            if (rootRect.height > 0) {
              const blocks = Array.from(
                clonedTarget.querySelectorAll<HTMLElement>(
                  'tr, [data-pdf-keep-together="true"], .pdf-signature-block'
                )
              );
              for (const blk of blocks) {
                const r = blk.getBoundingClientRect();
                if (r.height > 4 && r.bottom > rootRect.top && r.top < rootRect.bottom) {
                  keepTogetherRatios.push({
                    topRatio: Math.max(0, (r.top - rootRect.top) / rootRect.height),
                    bottomRatio: Math.min(1, (r.bottom - rootRect.top) / rootRect.height),
                    isSignature:
                      blk.classList.contains('pdf-signature-block') ||
                      blk.getAttribute('data-pdf-keep-together') === 'true'
                  });
                }
              }
            }
          }
        }
      });

      if (!primaryCanvas) {
        primaryCanvas = pageCanvas;
      }

      const naturalImgH = (pageCanvas.height * printableWidth) / pageCanvas.width;

      // Jika halaman bertipe flow (seperti Lampiran Wawancara Ortu) atau tingginya melebihi 1 halaman F4 (>5%),
      // potong secara vertikal menjadi halaman-halaman F4 dengan lebar 100% penuh agar TIDAK PERNAH MENGECIL!
      if ((isFlowSlice && naturalImgH > printableHeight) || naturalImgH > printableHeight * 1.05) {
        const slicedPages = sliceCanvasToFullWidthPages(
          pageCanvas,
          keepTogetherRatios,
          printableWidth,
          printableHeight,
          margin,
          sliceScale,
          jpegQuality,
          imageFormat
        );
        allRenderedPages.push(...slicedPages);
      } else {
        const imgData = imageFormat === 'png'
          ? pageCanvas.toDataURL('image/png')
          : pageCanvas.toDataURL('image/jpeg', jpegQuality);
        let renderW = printableWidth;
        let renderH = naturalImgH;
        let offsetX = margin;
        const offsetY = margin;

        if (renderH > printableHeight) {
          const ratio = printableHeight / renderH;
          renderH = printableHeight;
          renderW = printableWidth * ratio;
          offsetX = margin + (printableWidth - renderW) / 2;
        }

        allRenderedPages.push({
          imgData,
          offsetX,
          offsetY,
          renderW,
          renderH
        });
      }
    }

    const totalPagesCount = allRenderedPages.length || 1;
    for (let i = 0; i < allRenderedPages.length; i++) {
      if (i > 0) {
        pdf.addPage();
      }
      const pg = allRenderedPages[i];
      pdf.addImage(pg.imgData, pdfImageType, pg.offsetX, pg.offsetY, pg.renderW, pg.renderH, undefined, 'FAST');

      if (!hideFooter) {
        pdf.setFontSize(7.5);
        pdf.setTextColor(100, 116, 139);
        pdf.text(`${defaultFooter} (Halaman ${i + 1} dari ${totalPagesCount})`, margin, pageHeight - 5.5);
      }
    }
  } else {
    // DOKUMEN STANDARD / FLOW (Kartu Peserta atau Dokumen Wawancara / Observasi)
    const keepTogetherRatios: KeepTogetherRatioBox[] = [];
    const approxHeight = Math.max(element.scrollHeight || 0, element.offsetHeight || 0, 1100);
    const safeScale = resolveSafeCanvasScale(scale, approxHeight, 794);

    const canvas = await html2canvas(element, {
      scale: safeScale,
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      logging: false,
      imageTimeout: 6000,
      windowWidth: 1024,
      scrollX: 0,
      scrollY: 0,
      onclone: async (clonedDoc, clonedEl) => {
        await prepareClonedDocument(clonedDoc, clonedEl, element.id);
        const target = (clonedEl ||
          (element.id ? clonedDoc.getElementById(element.id) : null) ||
          clonedDoc.querySelector('.print-container')) as HTMLElement | null;
        if (target) {
          const rootRect = target.getBoundingClientRect();
          if (rootRect.height > 0) {
            const blocks = Array.from(
              target.querySelectorAll<HTMLElement>(
                'tr, [data-pdf-keep-together="true"], .pdf-signature-block'
              )
            );
            for (const blk of blocks) {
              const r = blk.getBoundingClientRect();
              if (r.height > 4 && r.bottom > rootRect.top && r.top < rootRect.bottom) {
                keepTogetherRatios.push({
                  topRatio: Math.max(0, (r.top - rootRect.top) / rootRect.height),
                  bottomRatio: Math.min(1, (r.bottom - rootRect.top) / rootRect.height),
                  isSignature:
                    blk.classList.contains('pdf-signature-block') ||
                    blk.getAttribute('data-pdf-keep-together') === 'true'
                });
              }
            }
          }
        }
      }
    });

    primaryCanvas = canvas;
    const totalImgHeight = (canvas.height * printableWidth) / canvas.width;

    if (totalImgHeight <= printableHeight) {
      const imgData = imageFormat === 'png'
        ? canvas.toDataURL('image/png')
        : canvas.toDataURL('image/jpeg', jpegQuality);
      pdf.addImage(imgData, pdfImageType, margin, margin, printableWidth, totalImgHeight, undefined, 'FAST');

      if (!hideFooter) {
        pdf.setFontSize(7.5);
        pdf.setTextColor(100, 116, 139);
        pdf.text(defaultFooter, margin, Math.min(pageHeight - 5.5, margin + totalImgHeight + 5));
      }
    } else {
      const slicedPages = sliceCanvasToFullWidthPages(
        canvas,
        keepTogetherRatios,
        printableWidth,
        printableHeight,
        margin,
        safeScale,
        jpegQuality,
        imageFormat
      );
      const totalPages = slicedPages.length || 1;
      for (let i = 0; i < slicedPages.length; i++) {
        if (i > 0) {
          pdf.addPage();
        }
        const pg = slicedPages[i];
        pdf.addImage(pg.imgData, pdfImageType, pg.offsetX, pg.offsetY, pg.renderW, pg.renderH, undefined, 'FAST');

        if (!hideFooter) {
          pdf.setFontSize(7.5);
          pdf.setTextColor(100, 116, 139);
          pdf.text(`${defaultFooter} (Halaman ${i + 1} dari ${totalPages})`, margin, pageHeight - 5.5);
        }
      }
    }
  }

  if (mainDocFontFixStyle && mainDocFontFixStyle.parentNode) {
    mainDocFontFixStyle.parentNode.removeChild(mainDocFontFixStyle);
  }

  const cleanFileName = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;
  return {
    pdf,
    primaryCanvas: primaryCanvas || document.createElement('canvas'),
    cleanFileName
  };
}

/**
 * Menghasilkan representasi Base64 PDF dan gambar dokumen dari elemen DOM
 * agar file yang disimpan ke Google Drive 100% identik dengan file PDF hasil unduhan.
 */
export async function generateElementPdfBase64(
  options: DownloadPdfOptions
): Promise<{ pdfBase64: string; imgBase64: string; fileName: string }> {
  const restoreComputedStyle = patchGetComputedStyle(window);

  const parentScrolls: { el: HTMLElement; top: number; left: number }[] = [];
  let pScroll: HTMLElement | null = options.element.parentElement;
  while (pScroll) {
    if (pScroll.scrollTop > 0 || pScroll.scrollLeft > 0) {
      parentScrolls.push({ el: pScroll, top: pScroll.scrollTop, left: pScroll.scrollLeft });
      pScroll.scrollTop = 0;
      pScroll.scrollLeft = 0;
    }
    pScroll = pScroll.parentElement;
  }

  try {
    const { pdf, primaryCanvas, cleanFileName } = await buildPdfAndCanvasFromElement({
      ...options,
      format: 'f4',
      scale: 3.5,
      imageFormat: 'png',
      jpegQuality: 0.98
    });
    let pdfDataUri = pdf.output('datauristring');
    if (pdfDataUri.length > 18 * 1024 * 1024) {
      const fallback = await buildPdfAndCanvasFromElement({
        ...options,
        format: 'f4',
        scale: 3,
        imageFormat: 'jpeg',
        jpegQuality: 0.96
      });
      pdfDataUri = fallback.pdf.output('datauristring');
    }
    const imgBase64 = primaryCanvas.width > 0 ? primaryCanvas.toDataURL('image/png') : '';
    return {
      pdfBase64: pdfDataUri,
      imgBase64,
      fileName: cleanFileName
    };
  } finally {
    for (const item of parentScrolls) {
      item.el.scrollTop = item.top;
      item.el.scrollLeft = item.left;
    }
    restoreComputedStyle();
  }
}

export async function downloadElementAsPdf(options: DownloadPdfOptions): Promise<void> {
  const restoreComputedStyle = patchGetComputedStyle(window);

  // Simpan posisi scroll parent agar dokumen tidak terpotong saat user membuka pratinjau dalam keadaan scroll
  const parentScrolls: { el: HTMLElement; top: number; left: number }[] = [];
  let pScroll: HTMLElement | null = options.element.parentElement;
  while (pScroll) {
    if (pScroll.scrollTop > 0 || pScroll.scrollLeft > 0) {
      parentScrolls.push({ el: pScroll, top: pScroll.scrollTop, left: pScroll.scrollLeft });
      pScroll.scrollTop = 0;
      pScroll.scrollLeft = 0;
    }
    pScroll = pScroll.parentElement;
  }

  try {
    const { pdf, cleanFileName } = await buildPdfAndCanvasFromElement({
      ...options,
      format: 'f4',
      scale: 3.5,
      imageFormat: 'png',
      jpegQuality: 0.98
    });

    let downloaded = false;
    try {
      pdf.save(cleanFileName);
      downloaded = true;
    } catch (saveErr) {
      console.warn('pdf.save fallback to blob anchor:', saveErr);
    }

    if (!downloaded) {
      try {
        const blob = pdf.output('blob');
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.style.display = 'none';
        link.href = blobUrl;
        link.download = cleanFileName;
        document.body.appendChild(link);
        link.click();
        setTimeout(() => {
          if (link.parentNode) link.parentNode.removeChild(link);
          URL.revokeObjectURL(blobUrl);
        }, 2000);
      } catch (blobErr) {
        console.error('Download anchor failed:', blobErr);
        throw blobErr;
      }
    }
  } finally {
    for (const item of parentScrolls) {
      item.el.scrollTop = item.top;
      item.el.scrollLeft = item.left;
    }
    restoreComputedStyle();
  }
}

/**
 * Mempersiapkan dokumen klon html2canvas:
 * 1. Berbagi font yang sudah dimuat ke dokumen klon dan memastikan fonts.ready.
 * 2. Memperbaiki kalkulasi baseline font html2canvas (mengatasi bug Tailwind Preflight img { display: block }).
 * 3. Memaksa tabel desktop & elemen cetak tampil utuh (hidden sm:block -> block).
 * 4. Memaksa font seragam Plus Jakarta Sans pada SEMUA elemen (tanpa serif/Times New Roman).
 * 5. Mengganti semua gambar logo dengan Data URI Base64 (0% CORS taint / error).
 * 6. Membuka semua overflow modal dan menstabilkan lebar dokumen ke 794px F4 standard.
 */
async function prepareClonedDocument(
  clonedDoc: Document,
  clonedEl?: HTMLElement | null,
  fallbackId?: string
): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts && (clonedDoc as any).fonts) {
    try {
      document.fonts.forEach((font) => {
        (clonedDoc as any).fonts.add(font);
      });
    } catch {
      // fallback
    }
  }

  if ((clonedDoc as any).fonts?.ready) {
    try {
      await (clonedDoc as any).fonts.ready;
    } catch {
      // lanjut tanpa jeda
    }
  }

  const uniformStyle = clonedDoc.createElement('style');
  uniformStyle.textContent = `
    *, *::before, *::after, html, body, div, table, thead, tbody, tfoot, tr, td, th, h1, h2, h3, h4, h5, h6, p, span, strong, b, em, label, input, textarea {
      font-family: 'Plus Jakarta Sans', Arial, Helvetica, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      -webkit-font-smoothing: antialiased !important;
      -moz-osx-font-smoothing: grayscale !important;
      text-rendering: geometricPrecision !important;
      box-shadow: none !important;
      text-shadow: none !important;
    }
    img {
      display: inline-block !important;
      image-rendering: -webkit-optimize-contrast !important;
    }
    body > div[style*="visibility: hidden"] > img,
    img[width="1"][height="1"] {
      display: inline !important;
      vertical-align: baseline !important;
      max-width: none !important;
      width: 1px !important;
      height: 1px !important;
      margin: 0 !important;
      padding: 0 !important;
    }
    table, tr, td, th {
      font-family: 'Plus Jakarta Sans', Arial, Helvetica, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
      vertical-align: middle;
    }
    .font-mono {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace !important;
    }
    .no-print {
      display: none !important;
    }
    .a4-page-slice, .a4-page-slice.hidden {
      display: flex !important;
      flex-direction: column !important;
      justify-content: space-between !important;
      width: 794px !important;
      max-width: 794px !important;
      min-width: 794px !important;
      height: auto !important;
      max-height: none !important;
      overflow: visible !important;
      box-sizing: border-box !important;
      background-color: #ffffff !important;
      box-shadow: none !important;
      margin: 0 auto !important;
    }
    .a4-page-slice.a4-page-top {
      justify-content: flex-start !important;
    }
    .block.sm\\:hidden, div.block.sm\\:hidden {
      display: none !important;
    }
    .hidden.sm\\:block, div.hidden.sm\\:block, .hidden.print\\:block {
      display: block !important;
    }
    table.hidden.sm\\:block {
      display: table !important;
    }
  `;
  (clonedDoc.head || clonedDoc.documentElement).appendChild(uniformStyle);

  sanitizeDocumentForCanvas(clonedDoc);

  const target = (clonedEl ||
    (fallbackId ? clonedDoc.getElementById(fallbackId) : null) ||
    clonedDoc.querySelector('.print-container')) as HTMLElement;
  if (target) {
    let p: HTMLElement | null = target.parentElement;
    while (p && p !== clonedDoc.body) {
      p.style.overflow = 'visible';
      p.style.height = 'auto';
      p.style.maxHeight = 'none';
      p.style.position = 'static';
      p.style.transform = 'none';
      p.style.inset = 'auto';
      p.style.display = 'block';
      p = p.parentElement;
    }

    if (clonedDoc.body) {
      clonedDoc.body.style.overflow = 'visible';
      clonedDoc.body.style.height = 'auto';
      clonedDoc.body.style.backgroundColor = '#ffffff';
    }

    target.style.position = 'static';
    target.style.transform = 'none';
    target.style.width = '794px';
    target.style.maxWidth = '794px';
    target.style.minWidth = '794px';
    target.style.height = 'auto';
    target.style.maxHeight = 'none';
    target.style.overflow = 'visible';
    target.style.margin = '0 auto';
    target.style.backgroundColor = '#ffffff';
    target.style.boxShadow = 'none';
  }

  const allImgs = Array.from(clonedDoc.querySelectorAll('img'));
  allImgs.forEach((img) => {
    if (!img.src) return;
    if (
      img.src.includes('logo-smpit-pondok-duta') ||
      img.alt?.toLowerCase().includes('logo') ||
      (img.src.endsWith('.png') && img.src.includes('logo'))
    ) {
      img.src = LOGO_PONDOK_DUTA_BASE64;
      return;
    }

    if (img.src.startsWith('data:')) return;

    if (img.src.startsWith('/') || img.src.startsWith(window.location.origin)) {
      img.crossOrigin = 'anonymous';
      return;
    }

    img.crossOrigin = 'anonymous';
  });
}

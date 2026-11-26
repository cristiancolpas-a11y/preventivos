import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { PDFDocument, StandardFonts, rgb } from "https://esm.sh/pdf-lib@1.17.1";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")!;
const FROM = "Rutinas Flota <rutinas@resend.dev>"; // o tu dominio verificado en Resend

const DEFAULT_RECIPIENTS = [
  "edgar.arrieta@ab-inbev.com",
  "fernando.guzmanA-ext@ab-inbev.com",
  "cristian.colpas@logisticos.co"
];

async function fetchImageAsBytes(url: string, pdfDoc: PDFDocument) {
  try {
    if (!url || !url.startsWith('http')) return null;
    const res = await fetch(url);
    if (!res.ok) return null;
    const arrayBuffer = await res.arrayBuffer();
    const uint8 = new Uint8Array(arrayBuffer);
    
    // Try embedding as jpg or png
    try {
      return await pdfDoc.embedJpg(uint8);
    } catch {
      try {
        return await pdfDoc.embedPng(uint8);
      } catch {
        return null;
      }
    }
  } catch (err) {
    console.warn("Error fetching image for PDF:", url, err);
    return null;
  }
}

serve(async (req) => {
  try {
    const body = await req.json();
    const record = body.record;
    const recipients = body.recipients || DEFAULT_RECIPIENTS;

    // 1) Generar PDF con pdf-lib en Deno
    const pdfDoc = await PDFDocument.create();
    let page = pdfDoc.addPage([595.28, 841.89]); // A4
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    
    let y = 800;
    const margin = 40;
    const pageWidth = 595.28;
    
    const drawLine = (text: string, f = font, size = 10, color = rgb(0.05, 0.1, 0.2)) => {
      if (y < 50) {
        page = pdfDoc.addPage([595.28, 841.89]);
        y = 800;
      }
      page.drawText(text, { x: margin, y, size, font: f, color });
      y -= size + 6;
    };

    // Header banner box
    page.drawRectangle({
      x: margin,
      y: y - 40,
      width: pageWidth - (margin * 2),
      height: 45,
      color: rgb(0.05, 0.17, 0.3)
    });
    page.drawText(`RUTINA ${record.routineNum || 1} — MANTENIMIENTO PREVENTIVO`, {
      x: margin + 12,
      y: y - 25,
      size: 14,
      font: bold,
      color: rgb(1, 1, 1)
    });
    y -= 60;

    // Vehicle details block
    drawLine(`Fecha: ${new Date(record.fecha || record.creado_en || Date.now()).toLocaleString()}`, bold, 10);
    drawLine(`Placa: ${record.placa}    |    Centro de Distribución: ${record.cd}`);
    drawLine(`Frecuencia: ${record.frecuencia}    |    Taller: ${record.taller}`);
    drawLine(`Kilometraje: ${record.kilometraje?.toLocaleString()} km`);
    if (record.notasGenerales || record.notas) {
      drawLine(`Notas Generales: ${record.notasGenerales || record.notas}`);
    }
    y -= 10;

    // KPIs calculation
    const responses = record.responses || {};
    const items = Object.values(responses);
    const total = items.length;
    const oks = items.filter((r: any) => r.status === 'OK').length;
    const fails = items.filter((r: any) => r.status === 'FAIL').length;
    const compliance = total > 0 ? Math.round((oks / total) * 100) : 100;

    drawLine(`Resumen KPIs: Total Ítems: ${total}  |  OK: ${oks}  |  FAIL: ${fails}  |  Cumplimiento: ${compliance}%`, bold, 10, rgb(0.1, 0.4, 0.2));
    y -= 15;

    // Checklist results
    drawLine("Resultados del Checklist:", bold, 12, rgb(0.05, 0.17, 0.3));
    y -= 4;

    for (const k of Object.keys(responses)) {
      const r: any = responses[k];
      const statusText = `[${r.status}]`;
      const novedad = r.noveltyDescription ? ` - Novedad: ${r.noveltyDescription}` : '';
      drawLine(`• [${r.category}] ${r.itemName || k} : ${statusText}${novedad}`, font, 8.5);
    }

    y -= 15;

    // Odometer Photo
    if (record.odometerPhotoUrl || record.km_foto_url) {
      drawLine("Foto del Odómetro / Tablero:", bold, 11);
      y -= 5;
      const odoUrl = record.odometerPhotoUrl || record.km_foto_url;
      const imgEmbed = await fetchImageAsBytes(odoUrl, pdfDoc);
      if (imgEmbed) {
        if (y < 160) {
          page = pdfDoc.addPage([595.28, 841.89]);
          y = 800;
        }
        page.drawImage(imgEmbed, { x: margin, y: y - 120, width: 180, height: 110 });
        y -= 130;
      }
    }

    // Per-item photos
    const itemsWithPhotos = items.filter((r: any) => r.itemPhotoUrl);
    if (itemsWithPhotos.length > 0) {
      if (y < 160) {
        page = pdfDoc.addPage([595.28, 841.89]);
        y = 800;
      }
      drawLine("Registro Fotográfico por Ítems:", bold, 11);
      y -= 5;

      for (const r of itemsWithPhotos) {
        const embed = await fetchImageAsBytes((r as any).itemPhotoUrl, pdfDoc);
        if (embed) {
          if (y < 140) {
            page = pdfDoc.addPage([595.28, 841.89]);
            y = 800;
          }
          page.drawImage(embed, { x: margin, y: y - 100, width: 130, height: 90 });
          page.drawText(`${(r as any).itemName} [${(r as any).status}]`, { x: margin + 140, y: y - 50, size: 9, font: bold });
          y -= 110;
        }
      }
    }

    // Signature
    if (record.signatureUrl || record.firma_url) {
      if (y < 120) {
        page = pdfDoc.addPage([595.28, 841.89]);
        y = 800;
      }
      drawLine("Firma del Inspector / Mecánico:", bold, 10);
      y -= 5;
      const sigEmbed = await fetchImageAsBytes(record.signatureUrl || record.firma_url, pdfDoc);
      if (sigEmbed) {
        page.drawImage(sigEmbed, { x: margin, y: y - 70, width: 150, height: 60 });
      }
    }

    const pdfBytes = await pdfDoc.save();
    const pdfB64 = btoa(String.fromCharCode(...new Uint8Array(pdfBytes)));

    // 2) Enviar correo con Resend
    const emailRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { 
        "Authorization": `Bearer ${RESEND_API_KEY}`, 
        "Content-Type": "application/json" 
      },
      body: JSON.stringify({
        from: FROM,
        to: recipients,
        subject: `Rutina ${record.routineNum || 1} - ${record.placa} - ${new Date().toLocaleDateString()}`,
        html: `<p>Informe oficial de mantenimiento preventivo (Rutina ${record.routineNum || 1}) para el vehículo placa <b>${record.placa}</b>.</p><p>Se adjunta el reporte en formato PDF.</p>`,
        attachments: [{ filename: `rutina_${record.routineNum || 1}_${record.placa}.pdf`, content: pdfB64 }]
      })
    });

    if (!emailRes.ok) {
      const errText = await emailRes.text();
      throw new Error("Resend API error: " + errText);
    }

    return new Response(JSON.stringify({ ok: true }), { 
      headers: { "Content-Type": "application/json" } 
    });
  } catch (e) {
    console.error("Error in enviar-rutina Edge Function:", e);
    return new Response(JSON.stringify({ ok: false, error: String(e) }), { 
      status: 500, 
      headers: { "Content-Type": "application/json" } 
    });
  }
});

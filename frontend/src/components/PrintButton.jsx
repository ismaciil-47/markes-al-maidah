import { useAlert } from "../context/ConfirmContext";

export default function PrintButton({ title = "Report" }) {
  const alert = useAlert();

  const handlePrint = async () => {
    const printStyle = `
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Poppins', sans-serif; font-size: 13px; color: #1a1a1a; background: white; padding: 24px; }
        h1 { font-family: 'Poppins', sans-serif; font-size: 18px; letter-spacing: 0.15em; text-transform: uppercase; color: #141B2D; margin-bottom: 4px; }
        .print-header { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 16px; border-bottom: 2px solid #0E3661; margin-bottom: 20px; }
        .school-name { font-family: 'Poppins', sans-serif; font-size: 22px; font-weight: 700; color: #141B2D; letter-spacing: 0.2em; }
        .school-sub { font-size: 12px; color: #888; margin-top: 2px; }
        .report-meta { text-align: right; font-size: 11px; color: #666; }
        .report-meta strong { color: #333; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        thead th { background: #F2F2F2; color: #141B2D; font-family: 'Poppins', sans-serif; font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase; padding: 8px 10px; border-bottom: 2px solid #0E3661; text-align: left; }
        tbody td { padding: 7px 10px; border-bottom: 1px solid #e2e8f0; font-size: 12px; }
        tbody tr:nth-child(even) { background: #F2F2F2; }
        .badge { display: inline-block; padding: 2px 8px; border-radius: 3px; font-size: 10px; font-family: 'Poppins', sans-serif; letter-spacing: 0.05em; font-weight: 600; }
        .badge-success { background: #dcfce7; color: #166534; }
        .badge-danger { background: #fee2e2; color: #991b1b; }
        .badge-warning { background: #fef9c3; color: #854d0e; }
        .badge-neutral { background: #F2F2F2; color: #475569; }
        .stat-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 12px; margin-bottom: 20px; }
        .stat-box { border: 1px solid #e2e8f0; border-radius: 4px; padding: 12px; text-align: center; }
        .stat-val { font-family: 'Poppins', sans-serif; font-size: 22px; font-weight: 700; color: #141B2D; }
        .stat-lbl { font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: #888; margin-top: 2px; }
        .section-title { font-family: 'Poppins', sans-serif; font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase; color: #141B2D; padding: 8px 0; border-bottom: 1px solid #e2e8f0; margin-bottom: 12px; margin-top: 20px; }
        .progress-bar { height: 6px; background: #F2F2F2; border-radius: 3px; overflow: hidden; }
        .progress-fill { height: 100%; background: #0E3661; border-radius: 3px; }
        .footer { margin-top: 30px; padding-top: 12px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 10px; color: #aaa; }
        @media print {
          body { padding: 0; }
          button { display: none !important; }
        }
      </style>
    `;

    const content = document.querySelector(".printable-report");
    if (!content) {
      await alert("No printable content found", { title: "Print Error" });
      return;
    }

    const clone = content.cloneNode(true);
    clone.querySelectorAll(".badge").forEach((el) => {
      const cls =
        [...el.classList].find((c) => c.startsWith("badge-")) || "badge-neutral";
      el.className = `badge ${cls}`;
    });

    const w = window.open("", "_blank", "width=900,height=700");
    w.document.write(`
      <!DOCTYPE html><html><head><title>${title}</title>${printStyle}</head><body>
        <div class="print-header">
          <div>
            <div class="school-name">MARKIZ</div>
            <div class="school-sub">المدرسة الإسلامية — Islamic School Management</div>
          </div>
          <div class="report-meta">
            <strong>${title}</strong><br/>
            Generated: ${new Date().toLocaleDateString("en", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}<br/>
            Time: ${new Date().toLocaleTimeString()}
          </div>
        </div>
        ${clone.innerHTML}
        <div class="footer">Markiz Islamic School Management System — Confidential</div>
      </body></html>
    `);
    w.document.close();
    setTimeout(() => {
      w.focus();
      w.print();
    }, 600);
  };

  return (
    <button
      className="btn btn-secondary"
      onClick={handlePrint}
      style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
    >
      <span style={{ fontSize: "0.85rem" }}>⎙</span> Print Report
    </button>
  );
}

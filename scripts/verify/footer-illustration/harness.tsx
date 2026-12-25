import { createRoot } from "react-dom/client";
import "./src/index.css";
import Footer from "./src/components/layout/footer/Footer";
import IllustrationReportCard from "./src/components/question/IllustrationReportCard";
import IllustrationSummaryContent from "./src/components/question/IllustrationSummaryContent";

const html = await (await fetch("/verify-visual.html")).text();
createRoot(document.getElementById("root") as HTMLElement).render(
  <div className="p-4">
    <IllustrationReportCard
      title="イラスト要約"
      downloadButtonText="PDFダウンロード"
      printSection="illustration"
      printSubject="確認"
    >
      <IllustrationSummaryContent visualReport={html} />
    </IllustrationReportCard>
    <Footer />
  </div>
);

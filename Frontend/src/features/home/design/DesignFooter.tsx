import Link from "next/link";
import "./home-design.css";

// Shared site footer in the adopted design. Wrapped in `.home-design` so the
// design CSS applies only to the footer, never the page content.
type L = [label: string, href: string];

const SERVICES: L[] = [
  ["حجز أطباء عيادات", "/doctors"],
  ["استشارات أونلاين بالفيديو", "/doctors"],
  ["كشف طبي منزلي", "/doctors"],
  ["سحب تحاليل منزلية", "/labs"],
  ["الملف الطبي الإلكتروني", "/login"],
  ["باقات الرعاية الصحية", "/login"],
];
const SPECS: L[] = [
  ["أمراض باطنة وجهاز هضمي", "/doctors?specialty=internal"],
  ["أمراض قلب وأوعية دموية", "/doctors?specialty=cardiology"],
  ["طب الأطفال وحديثي الولادة", "/doctors?specialty=pediatrics"],
  ["جراحة عظام ومفاصل", "/doctors?specialty=orthopedics"],
  ["أمراض جلدية وتجميل", "/doctors?specialty=dermatology"],
  ["نساء وتوليد", "/doctors?specialty=gynecology"],
];
const COMPANY: L[] = [
  ["عن منصة أفيسينا", "/"],
  ["انضم كطبيب معتمد", "/login"],
  ["الشراكات والمؤسسات", "/login"],
  ["الصيدليات", "/pharmacies"],
  ["المعامل", "/labs"],
];
const HELP: L[] = [
  ["الأسئلة الشائعة", "/"],
  ["دليل استشارات الفيديو", "/doctors"],
];

function Col({ title, links }: { title: string; links: L[] }) {
  return (
    <div className="footer-col">
      <h4>{title}</h4>
      <ul className="footer-links">
        {links.map(([label, href]) => (
          <li key={label}>
            <Link href={href}>{label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DesignFooter() {
  return (
    <div className="home-design home-design--bare">
      <footer>
        <div className="wrap">
          <div className="footer-grid">
            <div className="footer-col">
              <Link href="/" className="brand">
                <div className="mark"><i className="fa-solid fa-heart-pulse"></i></div>
                <div>
                  <div className="name" style={{ color: "#fff" }}>Avicena</div>
                  <div className="sub" style={{ color: "#8EAAA7" }}>HEALTHCARE</div>
                </div>
              </Link>
              <p className="footer-brand-desc">منصة الرعاية الصحية الرائدة التي تجمع نخبة من أمهر الأطباء والمراكز الطبية لتقديم تجربة علاجية متكاملة وسلسة.</p>
              <div className="footer-social-row">
                <a href="#" className="social-link-btn" aria-label="Facebook"><i className="fa-brands fa-facebook-f"></i></a>
                <a href="#" className="social-link-btn" aria-label="Twitter"><i className="fa-brands fa-x-twitter"></i></a>
                <a href="#" className="social-link-btn" aria-label="Instagram"><i className="fa-brands fa-instagram"></i></a>
                <a href="#" className="social-link-btn" aria-label="LinkedIn"><i className="fa-brands fa-linkedin-in"></i></a>
              </div>
            </div>

            <Col title="خدمات المنصة" links={SERVICES} />
            <Col title="أشهر التخصصات" links={SPECS} />
            <Col title="الشركة" links={COMPANY} />
            <Col title="المساعدة والدعم" links={HELP} />
          </div>

          <div className="footer-bottom">
            <div>© 2026 Avicena Healthcare. جميع الحقوق محفوظة.</div>
            <div>رعاية صحية بمعايير عالمية · خصوصية وأمان معتمد 🔒</div>
          </div>
        </div>
      </footer>
    </div>
  );
}

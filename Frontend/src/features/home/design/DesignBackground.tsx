// Fixed medical-icon background pattern (extracted from the design) — rendered
// once behind all public pages so they share the home page look.
import "./home-design.css";

export function DesignBackground() {
  return (
          <div className="page-medical-bg" aria-hidden="true">
            <div className="medical-bg-pattern" style={{ opacity: '0.4' }}></div>
            
            {/* Rich Array of Static Medical Icons Organically Distributed Across Page Background */}
            
            {/* Zone 1: Upper Page (5% - 20%) */}
            <div className="medical-bg-symbol" style={{ top: '8%', left: '4%', fontSize: '28px', opacity: '0.08', transform: 'rotate(-12deg)' }}><i className="fa-solid fa-stethoscope"></i></div>
            <div className="medical-bg-symbol" style={{ top: '10%', right: '5%', fontSize: '26px', opacity: '0.085', transform: 'rotate(10deg)' }}><i className="fa-solid fa-heart-pulse"></i></div>
            <div className="medical-bg-symbol hide-mobile" style={{ top: '14%', left: '18%', fontSize: '24px', opacity: '0.07', transform: 'rotate(-8deg)' }}><i className="fa-solid fa-shield-heart"></i></div>
            <div className="medical-bg-symbol hide-mobile" style={{ top: '16%', right: '19%', fontSize: '22px', opacity: '0.075', transform: 'rotate(15deg)' }}><i className="fa-solid fa-prescription-bottle-medical"></i></div>
            <div className="medical-bg-symbol" style={{ top: '18%', left: '8%', fontSize: '24px', opacity: '0.08', transform: 'rotate(6deg)' }}><i className="fa-solid fa-tooth"></i></div>
            <div className="medical-bg-symbol hide-mobile" style={{ top: '19%', right: '38%', fontSize: '22px', opacity: '0.065', transform: 'rotate(-14deg)' }}><i className="fa-solid fa-eye"></i></div>
    
            {/* Zone 2: Upper-Mid Page (21% - 35%) */}
            <div className="medical-bg-symbol" style={{ top: '24%', right: '6%', fontSize: '28px', opacity: '0.08', transform: 'rotate(-18deg)' }}><i className="fa-solid fa-hospital"></i></div>
            <div className="medical-bg-symbol hide-mobile" style={{ top: '26%', left: '22%', fontSize: '22px', opacity: '0.075', transform: 'rotate(12deg)' }}><i className="fa-solid fa-syringe"></i></div>
            <div className="medical-bg-symbol" style={{ top: '29%', left: '5%', fontSize: '26px', opacity: '0.08', transform: 'rotate(-10deg)' }}><i className="fa-solid fa-lungs"></i></div>
            <div className="medical-bg-symbol hide-mobile" style={{ top: '31%', right: '16%', fontSize: '24px', opacity: '0.07', transform: 'rotate(14deg)' }}><i className="fa-solid fa-pills"></i></div>
            <div className="medical-bg-symbol hide-mobile" style={{ top: '33%', left: '36%', fontSize: '24px', opacity: '0.065', transform: 'rotate(-8deg)' }}><i className="fa-solid fa-brain"></i></div>
            <div className="medical-bg-symbol" style={{ top: '35%', right: '8%', fontSize: '24px', opacity: '0.075', transform: 'rotate(20deg)' }}><i className="fa-solid fa-bandage"></i></div>
    
            {/* Zone 3: Middle Page (36% - 50%) */}
            <div className="medical-bg-symbol" style={{ top: '38%', left: '6%', fontSize: '30px', opacity: '0.08', transform: 'rotate(15deg)' }}><i className="fa-solid fa-microscope"></i></div>
            <div className="medical-bg-symbol hide-mobile" style={{ top: '41%', right: '24%', fontSize: '28px', opacity: '0.07', transform: 'rotate(-12deg)' }}><i className="fa-solid fa-dna"></i></div>
            <div className="medical-bg-symbol" style={{ top: '44%', right: '5%', fontSize: '26px', opacity: '0.08', transform: 'rotate(8deg)' }}><i className="fa-solid fa-file-medical"></i></div>
            <div className="medical-bg-symbol hide-mobile" style={{ top: '46%', left: '16%', fontSize: '24px', opacity: '0.075', transform: 'rotate(-16deg)' }}><i className="fa-solid fa-capsules"></i></div>
            <div className="medical-bg-symbol hide-mobile" style={{ top: '48%', right: '38%', fontSize: '22px', opacity: '0.065', transform: 'rotate(18deg)' }}><i className="fa-solid fa-bone"></i></div>
            <div className="medical-bg-symbol" style={{ top: '50%', left: '7%', fontSize: '26px', opacity: '0.08', transform: 'rotate(-10deg)' }}><i className="fa-solid fa-temperature-half"></i></div>
    
            {/* Zone 4: Mid-Lower Page (51% - 68%) */}
            <div className="medical-bg-symbol hide-mobile" style={{ top: '53%', left: '24%', fontSize: '26px', opacity: '0.07', transform: 'rotate(6deg)' }}><i className="fa-solid fa-truck-medical"></i></div>
            <div className="medical-bg-symbol" style={{ top: '55%', right: '7%', fontSize: '24px', opacity: '0.08', transform: 'rotate(-15deg)' }}><i className="fa-solid fa-droplet"></i></div>
            <div className="medical-bg-symbol hide-mobile" style={{ top: '58%', left: '12%', fontSize: '28px', opacity: '0.075', transform: 'rotate(12deg)' }}><i className="fa-solid fa-user-doctor"></i></div>
            <div className="medical-bg-symbol" style={{ top: '61%', right: '18%', fontSize: '28px', opacity: '0.08', transform: 'rotate(-8deg)' }}><i className="fa-solid fa-staff-snake"></i></div>
            <div className="medical-bg-symbol hide-mobile" style={{ top: '63%', left: '35%', fontSize: '22px', opacity: '0.065', transform: 'rotate(14deg)' }}><i className="fa-solid fa-flask-vial"></i></div>
            <div className="medical-bg-symbol" style={{ top: '66%', left: '5%', fontSize: '28px', opacity: '0.08', transform: 'rotate(-14deg)' }}><i className="fa-solid fa-kit-medical"></i></div>
            <div className="medical-bg-symbol hide-mobile" style={{ top: '68%', right: '6%', fontSize: '24px', opacity: '0.075', transform: 'rotate(10deg)' }}><i className="fa-solid fa-clipboard-check"></i></div>
    
            {/* Zone 5: Lower Page (69% - 84%) */}
            <div className="medical-bg-symbol" style={{ top: '71%', left: '18%', fontSize: '26px', opacity: '0.075', transform: 'rotate(-12deg)' }}><i className="fa-solid fa-user-nurse"></i></div>
            <div className="medical-bg-symbol hide-mobile" style={{ top: '73%', right: '22%', fontSize: '28px', opacity: '0.08', transform: 'rotate(15deg)' }}><i className="fa-solid fa-hand-holding-medical"></i></div>
            <div className="medical-bg-symbol" style={{ top: '76%', right: '5%', fontSize: '26px', opacity: '0.085', transform: 'rotate(-16deg)' }}><i className="fa-solid fa-heart-pulse"></i></div>
            <div className="medical-bg-symbol hide-mobile" style={{ top: '78%', left: '8%', fontSize: '30px', opacity: '0.08', transform: 'rotate(12deg)' }}><i className="fa-solid fa-stethoscope"></i></div>
            <div className="medical-bg-symbol hide-mobile" style={{ top: '81%', left: '38%', fontSize: '24px', opacity: '0.065', transform: 'rotate(-8deg)' }}><i className="fa-solid fa-syringe"></i></div>
            <div className="medical-bg-symbol" style={{ top: '83%', right: '14%', fontSize: '28px', opacity: '0.075', transform: 'rotate(16deg)' }}><i className="fa-solid fa-hospital"></i></div>
    
            {/* Zone 6: Bottom Page (85% - 98%) */}
            <div className="medical-bg-symbol hide-mobile" style={{ top: '86%', left: '14%', fontSize: '26px', opacity: '0.075', transform: 'rotate(-14deg)' }}><i className="fa-solid fa-prescription-bottle-medical"></i></div>
            <div className="medical-bg-symbol" style={{ top: '88%', right: '7%', fontSize: '30px', opacity: '0.08', transform: 'rotate(10deg)' }}><i className="fa-solid fa-microscope"></i></div>
            <div className="medical-bg-symbol hide-mobile" style={{ top: '90%', left: '28%', fontSize: '26px', opacity: '0.07', transform: 'rotate(-6deg)' }}><i className="fa-solid fa-lungs"></i></div>
            <div className="medical-bg-symbol" style={{ top: '92%', left: '6%', fontSize: '30px', opacity: '0.08', transform: 'rotate(18deg)' }}><i className="fa-solid fa-dna"></i></div>
            <div className="medical-bg-symbol hide-mobile" style={{ top: '94%', right: '25%', fontSize: '26px', opacity: '0.075', transform: 'rotate(-12deg)' }}><i className="fa-solid fa-brain"></i></div>
            <div className="medical-bg-symbol" style={{ top: '96%', right: '6%', fontSize: '28px', opacity: '0.08', transform: 'rotate(14deg)' }}><i className="fa-solid fa-shield-heart"></i></div>
            <div className="medical-bg-symbol hide-mobile" style={{ top: '97%', left: '20%', fontSize: '24px', opacity: '0.07', transform: 'rotate(-10deg)' }}><i className="fa-solid fa-file-medical"></i></div>
            <div className="medical-bg-symbol" style={{ top: '98%', right: '18%', fontSize: '26px', opacity: '0.075', transform: 'rotate(8deg)' }}><i className="fa-solid fa-kit-medical"></i></div>
          </div>
  );
}

import Footer from "@/components/Footer";
import HeaderCard from "@/components/HeaderCard";
import Navbar from "@/components/Navbar";

export default function ArtPortfolio() {
  return (
    <div>
      <Navbar></Navbar>

      {/* content */}
      <div className="mx-20 my-20">
        <div className="tabs tabs-lift">
          <input type="radio" name="my_tabs_3" className="tab" aria-label="Ilustraciones" defaultChecked />
          <div className="tab-content bg-base-100 border-base-300 p-6">
            <div className="grid grid-cols-4 gap-7">
              <div className="col-span-4 md:col-span-2 lg:col-span-1"><HeaderCard title="Portafolio de arte" route="/art"></HeaderCard></div>
            </div>
          </div>

          <input type="radio" name="my_tabs_3" className="tab" aria-label="Chibis" />
          <div className="tab-content bg-base-100 border-base-300 p-6">

            <div className="grid grid-cols-4 gap-7">
              <div className="col-span-4 md:col-span-2 lg:col-span-1"><HeaderCard title="Portafolio de arte" route="/art"></HeaderCard></div>
            </div>
          </div>

          <input type="radio" name="my_tabs_3" className="tab" aria-label="Webcomics" />
          <div className="tab-content bg-base-100 border-base-300 p-6">Tab content 3</div>

          <input type="radio" name="my_tabs_3" className="tab" aria-label="Mercancía" />
          <div className="tab-content bg-base-100 border-base-300 p-6">Tab content 4</div>
        </div>


      </div>
      {/* content */}

      <Footer></Footer>
    </div>

  );
}

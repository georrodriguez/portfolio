import Footer from "@/components/Footer";
import Header from "@/components/Header";
import HeaderCard from "@/components/HeaderCard";
import Navbar from "@/components/Navbar";

export default function Home() {
  return (
    <div>
      <Navbar></Navbar>
      <Header></Header>

      {/* content */}
      <div className="mx-20 my-20">
        <div className="grid grid-cols-4 gap-7">
          <div className="col-span-4 md:col-span-2 lg:col-span-1"><HeaderCard title="Portafolio de arte" route="/art"></HeaderCard></div>
          <div className="col-span-4 md:col-span-2 lg:col-span-1"><HeaderCard title="Programación" route="/development"></HeaderCard></div>
          <div className="col-span-4 md:col-span-2 lg:col-span-1"><HeaderCard title="Escritura y audiolibros" route="/books"></HeaderCard></div>
          <div className="col-span-4 md:col-span-2 lg:col-span-1"><HeaderCard title="Webcomics" route="/comics"></HeaderCard></div>
        </div>
      </div>
      {/* content */}

      <Footer></Footer>
    </div>

  );
}

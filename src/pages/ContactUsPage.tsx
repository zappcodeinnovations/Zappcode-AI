import Navbar from '../components/Navbar';
import ContactPage from '../components/ContactPage';
import Footer from '../components/Footer';

export default function ContactUsPage() {
  return (
    <>
      <Navbar />
      <div className="bg-[#F4F7FD] pt-20">
        <ContactPage />
      </div>
      <Footer />
    </>
  );
}

import Navbar from "../components/common/Navbar";
import ContactAgentCTA from "../components/user/ContactAgentCTA";
import FAQSearch from "../components/user/FAQSearch";
import RAGSearch from "../components/user/RAGSearch";

const Home = () => {
  return (
    <div className="min-h-screen bg-background text-on-background">
      <Navbar />

      <main className="mx-auto max-w-[1440px] px-6 py-10">
        <section className="mb-10 text-center">
          <div className="mx-auto mb-4 flex w-fit items-center gap-2 rounded-full bg-primary-fixed px-4 py-2 text-sm font-bold text-primary">
            <span className="material-symbols-outlined text-[18px]">
              auto_awesome
            </span>
            AI Powered Smart Service Desk
          </div>

          <h1 className="mb-4 text-4xl font-bold tracking-tight text-on-background md:text-5xl">
            How can we help you today?
          </h1>

          <p className="mx-auto max-w-2xl text-lg text-on-surface-variant">
            Search FAQs, ask the AI knowledge base, or contact a support agent
          </p>
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <FAQSearch />
          </aside>

          <section className="lg:col-span-8">
            <RAGSearch />
          </section>
        </section>

        {/* <ContactAgentCTA /> */}
      </main>
    </div>
  );
};

export default Home;
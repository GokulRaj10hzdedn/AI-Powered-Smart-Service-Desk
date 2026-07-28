import { useEffect, useState } from "react";
import Navbar from "../../components/common/Navbar";
import TicketDetails from "../../components/user/TicketDetails";
import TicketForm from "../../components/user/TicketForm";
import TicketList from "../../components/user/TicketList";
import { getMyTickets, getTicketDetail } from "../../api/ticketApi";

const UserTicketPage = () => {
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [mode, setMode] = useState("new");
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState("");

  const loadTickets = async () => {
    try {
      setLoadingTickets(true);
      setError("");

      const data = await getMyTickets();
      setTickets(data);
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to load tickets");
    } finally {
      setLoadingTickets(false);
    }
  };

  const loadTicketDetail = async (ticketId) => {
    try {
      setLoadingDetail(true);
      setError("");

      const data = await getTicketDetail(ticketId);
      setSelectedTicket(data);
      setMode("detail");
    } catch (err) {
      setError(err?.response?.data?.detail || "Unable to load ticket details");
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleTicketCreated = async (ticket) => {
    await loadTickets();
    await loadTicketDetail(ticket.id);
  };

  const handleRefreshSelectedTicket = async () => {
    if (selectedTicket?.id) {
      await loadTicketDetail(selectedTicket.id);
      await loadTickets();
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background text-on-background">
      <Navbar />

      <main className="flex flex-1 overflow-hidden">
        <section className="hidden w-[420px] shrink-0 md:block">
          {loadingTickets ? (
            <div className="flex h-full items-center justify-center border-r border-outline-variant/30 bg-surface-container-low text-on-surface-variant">
              Loading tickets...
            </div>
          ) : (
            <TicketList
              tickets={tickets}
              selectedTicketId={selectedTicket?.id}
              onSelectTicket={loadTicketDetail}
              onNewTicket={() => {
                setMode("new");
                setSelectedTicket(null);
              }}
            />
          )}
        </section>

        <section className="flex-1 overflow-hidden">
          {error && (
            <div className="m-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          {loadingDetail ? (
            <div className="flex h-full items-center justify-center bg-white text-on-surface-variant">
              Loading ticket details...
            </div>
          ) : mode === "new" ? (
            <TicketForm onTicketCreated={handleTicketCreated} />
          ) : (
            <TicketDetails
              ticket={selectedTicket}
              onRefresh={handleRefreshSelectedTicket}
            />
          )}
        </section>
      </main>
    </div>
  );
};

export default UserTicketPage;
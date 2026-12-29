import { useParams } from "react-router-dom";

function TicketDetails() {
    const { ticketNumber } = useParams();

    return (
        <div>
            <h1>Ticket Details</h1>
            <p>Ticket Number: {ticketNumber}</p>
        </div>
    );
}

export default TicketDetails;
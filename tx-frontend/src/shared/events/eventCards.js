/** Turns an admin's event into what the website card shows. */
import hackathonImg from "../../../assets/images/premium_hackathon_trophy.png";
import bootcampImg from "../../../assets/images/bootcamp_3d_illustration.png";
import workshopImg from "../../../assets/images/workshop_lightbulb_idea.png";

// Events have no uploaded picture, so each type has its own artwork.
const TYPE_IMAGES = {
  Hackathon: hackathonImg,
  Bootcamp: bootcampImg,
  "Industrial Training": bootcampImg,
  Workshop: workshopImg,
  Webinar: workshopImg,
};

export const TYPE_FILTERS = [
  ["all", "All Events"],
  ["Hackathon", "Hackathons"],
  ["Bootcamp", "Bootcamps"],
  ["Workshop", "Workshops"],
  ["Webinar", "Webinars"],
  ["Industrial Training", "Industrial Training"],
];

// A hybrid event can be attended either way.
const MODES = { Online: ["online"], Onsite: ["offline"], Hybrid: ["online", "offline"] };

function action(status, seatsLeft) {
  if (status !== "Registration open") return { label: "Coming Soon", open: false };
  return seatsLeft > 0 ? { label: "Register Now", open: true } : { label: "Fully Booked", open: false };
}

export function toCard(event) {
  const seatsLeft = Math.max(event.capacity - event.registrations, 0);
  return {
    ...event,
    img: TYPE_IMAGES[event.type] ?? hackathonImg,
    badge: event.type.toUpperCase(),
    modes: MODES[event.mode] ?? [],
    meta: [event.venue, event.mode].filter(Boolean).join(" • "),
    seats: `${seatsLeft} Seats Left`,
    joined: `${event.registrations} Joined`,
    action: event.registered ? { label: "Registered", open: false } : action(event.status, seatsLeft),
  };
}

export const toCards = (rows) => rows.map(toCard);

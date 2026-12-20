import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { apiRequest } from "../lib/api";
import { useAuth } from "./AuthContext";

export const DataContext = createContext(null);

async function fetchAll(token) {
  const events = await apiRequest("/events", { token });
  const clubs = await apiRequest("/clubs", { token });
  const myMemberships = await apiRequest("/memberships/me", { token });
  return { events, clubs, myMemberships };
}

function sortByDate(list) {
  return [...list].sort((a, b) => {
    return new Date(a.date).getTime() - new Date(b.date).getTime();
  });
}

export default function DataProvider(props) {
  const { token, logout } = useAuth();

  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [myMemberships, setMyMemberships] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!token) {
      return;
    }

    async function loadAll() {
      setIsLoading(true);
      setError(false);
      setEvents([]);
      setClubs([]);
      setMyMemberships([]);
      try {
        const data = await fetchAll(token);
        setEvents(data.events);
        setClubs(data.clubs);
        setMyMemberships(data.myMemberships);
      } catch (e) {
        console.error(e);
        setError(true);
      } finally {
        setIsLoading(false);
      }
    }

    loadAll();
  }, [token]);

  async function refresh() {
    try {
      const data = await fetchAll(token);
      setEvents(data.events);
      setClubs(data.clubs);
      setMyMemberships(data.myMemberships);
      setError(false);
    } catch (e) {
      console.error(e);
      if (e.status === 401) {
        await logout();
      }
      throw e;
    }
  }

  async function request(path, options = {}) {
    try {
      return await apiRequest(path, { ...options, token: token });
    } catch (e) {
      if (e.status === 401) {
        await logout();
      }
      throw e;
    }
  }

  const loadEvent = useCallback(
    (eventId) => {
      return apiRequest(`/events/${eventId}`, { token });
    },
    [token],
  );

  const loadClub = useCallback(
    (clubId) => {
      return apiRequest(`/clubs/${clubId}`, { token });
    },
    [token],
  );

  async function addEvent(fields) {
    const created = await request("/events", { method: "POST", body: fields });
    const newEvent = { ...created, isRegistered: false };
    setEvents(sortByDate([...events, newEvent]));
    return newEvent;
  }

  async function updateEvent(id, fields) {
    const updated = await request(`/events/${id}`, {
      method: "PATCH",
      body: fields,
    });
    const result = events.map((event) => {
      if (event.id === id) {
        return { ...updated, isRegistered: event.isRegistered };
      }
      return event;
    });
    setEvents(sortByDate(result));
  }

  async function deleteEvent(id) {
    await request(`/events/${id}`, { method: "DELETE" });
    const result = events.filter((event) => {
      if (event.id !== id) {
        return true;
      }
      return false;
    });
    setEvents(result);
  }

  function changeRegistration(eventId, isRegistered) {
    const result = events.map((event) => {
      if (event.id === eventId) {
        const count = event._count.registrations + (isRegistered ? 1 : -1);
        return {
          ...event,
          isRegistered: isRegistered,
          _count: { ...event._count, registrations: count },
        };
      }
      return event;
    });
    setEvents(result);
  }

  async function register(eventId) {
    await request(`/events/${eventId}/registration`, { method: "POST" });
    changeRegistration(eventId, true);
  }

  async function cancelRegistration(eventId) {
    await request(`/events/${eventId}/registration`, { method: "DELETE" });
    changeRegistration(eventId, false);
  }

  function findMyMembership(clubId) {
    return myMemberships.find((membership) => {
      if (membership.clubId === clubId) {
        return true;
      }
      return false;
    });
  }

  async function requestToJoin(clubId) {
    const membership = await request(`/clubs/${clubId}/memberships`, {
      method: "POST",
    });

    const club = clubs.find((c) => {
      if (c.id === clubId) {
        return true;
      }
      return false;
    });
    const withClub = { ...membership, club: { id: club.id, name: club.name } };

    const others = myMemberships.filter((m) => {
      if (m.clubId !== clubId) {
        return true;
      }
      return false;
    });
    setMyMemberships([withClub, ...others]);
  }

  async function removeOwnMembership(clubId) {
    const membership = findMyMembership(clubId);
    if (!membership) {
      return;
    }

    await request(`/memberships/${membership.id}`, { method: "DELETE" });

    const result = myMemberships.filter((m) => {
      if (m.id !== membership.id) {
        return true;
      }
      return false;
    });
    setMyMemberships(result);
  }

  async function cancelRequest(clubId) {
    await removeOwnMembership(clubId);
  }

  async function leaveClub(clubId) {
    await removeOwnMembership(clubId);
  }

  async function setRequestStatus(membershipId, status) {
    await request(`/memberships/${membershipId}`, {
      method: "PATCH",
      body: { status: status },
    });
  }

  async function removeMember(membershipId) {
    await request(`/memberships/${membershipId}`, { method: "DELETE" });
  }

  return (
    <DataContext
      value={{
        events,
        clubs,
        myMemberships,
        isLoading,
        error,
        refresh,
        loadEvent,
        loadClub,
        addEvent,
        updateEvent,
        deleteEvent,
        register,
        cancelRegistration,
        findMyMembership,
        requestToJoin,
        cancelRequest,
        leaveClub,
        setRequestStatus,
        removeMember,
      }}
    >
      {props.children}
    </DataContext>
  );
}

export function useData() {
  return useContext(DataContext);
}

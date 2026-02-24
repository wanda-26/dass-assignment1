export const generateGoogleCalendarLink = (event) => {
  const title = encodeURIComponent(event.name);
  const details = encodeURIComponent(event.description || "Join us for this amazing event!");
  const location = encodeURIComponent(event.location || "IIIT Hyderabad"); // Default if no location field
  
  
  const formatDate = (dateString) => {
    return new Date(dateString).toISOString().replace(/-|:|\.\d\d\d/g, "");
  };

  const start = formatDate(event.eventStartDate);
  const end = formatDate(event.eventEndDate);

  return `https://www.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}&dates=${start}/${end}`;
};

export const downloadICSFile = (event) => {
  const formatDate = (dateString) => {
    return new Date(dateString).toISOString().replace(/-|:|\.\d\d\d/g, "");
  };

  const icsContent = `
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Felicity EMS//EN
BEGIN:VEVENT
UID:${event._id}@felicity.iiit.ac.in
DTSTAMP:${formatDate(new Date())}
DTSTART:${formatDate(event.eventStartDate)}
DTEND:${formatDate(event.eventEndDate)}
SUMMARY:${event.name}
DESCRIPTION:${event.description || "Event Registration"}
LOCATION:${event.location || "IIIT Hyderabad"}
END:VEVENT
END:VCALENDAR`.trim();

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${event.name.replace(/\s+/g, "_")}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
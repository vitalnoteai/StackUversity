const appointments = { "42": "Room A at 09", "17": "Room B at 10" };
function lookup(id) {
  return Object.hasOwn(appointments, id) ? appointments[id] : "Missing";
}

export default async function Page({ params }) {
  const { id } = await params;
  return <main><h1>Booking {id}</h1><p>{lookup("42")}</p></main>;
}

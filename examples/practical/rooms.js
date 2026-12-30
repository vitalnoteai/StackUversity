// In a new training database only. Run this file just once.
db.trainingChat.insertMany([
  {room: "B", seq: 2, text: "Blue"},
  {room: "A", seq: 3, text: "Mail"},
  {room: "A", seq: 1, text: "Plan"},
  {room: "B", seq: 1, text: "Green"},
  {room: "A", seq: 2, text: "Pack"}
]);
printjson(db.trainingChat.find({room:"B"}).sort({seq:-1}).toArray());

const notes = [{ id: "R7", text: "Reports use CSV." }];
export const find = id => notes.find(note => note.id === id);

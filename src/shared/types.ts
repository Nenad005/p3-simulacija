export type SubjectDto = {
  id: string;
  name: string;
};

export type DeckDto = {
  id: string;
  name: string;
  subjectId: string;
};

export type UserDto = {
  id: string;
  name: string;
  email: string;
};

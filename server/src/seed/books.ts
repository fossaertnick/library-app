/** The books of the example library: title, authors, genre, year, pages, copies and a summary. All invented. */
export interface SeedBook {
  title: string;
  authors: string[];
  genre: string;
  year: number;
  pages: number;
  copies: number;
  language?: string;
  summary: string;
}

export const SEED_BOOKS: SeedBook[] = [
  { title: 'The Quiet Harbour', authors: ['Mira Holt'], genre: 'Novel', year: 2018, pages: 312, copies: 3, summary: 'A lighthouse keeper finds the letters of the man who had the job before her.' },
  { title: 'North of the Ferry', authors: ['Mira Holt'], genre: 'Novel', year: 2021, pages: 284, copies: 2, summary: 'Two sisters run a ferry that nobody needs any more.' },
  { title: 'A Map of Small Rooms', authors: ['Jonas Areli'], genre: 'Novel', year: 2015, pages: 198, copies: 1, summary: 'The life of an apartment building, told floor by floor.' },
  { title: 'The Glass Orchard', authors: ['Selma Quint'], genre: 'Fantasy', year: 2019, pages: 455, copies: 3, summary: 'Every tree in the orchard remembers one secret, and the harvest is near.' },
  { title: 'The Iron Orchard', authors: ['Selma Quint'], genre: 'Fantasy', year: 2022, pages: 502, copies: 2, summary: 'The second book about the orchard: somebody has sold a secret.' },
  { title: 'Salt Roads', authors: ['Peter Okonda'], genre: 'History', year: 2012, pages: 388, copies: 1, summary: 'How the trade in salt drew the first roads over the mountains.' },
  { title: 'Bridges and Their Builders', authors: ['Ada Lindqvist', 'Peter Okonda'], genre: 'History', year: 2017, pages: 240, copies: 2, summary: 'Twelve bridges, and the people who were sure they would hold.' },
  { title: 'Night Train to Vessel Street', authors: ['Corin Dale'], genre: 'Crime', year: 2020, pages: 336, copies: 3, summary: 'Inspector Marlow gets on the last train; one passenger never gets off.' },
  { title: 'The Clockmaker of Vessel Street', authors: ['Corin Dale'], genre: 'Crime', year: 2023, pages: 351, copies: 2, summary: 'All clocks in the shop stopped at the same minute, except one.' },
  { title: 'Cold Tea', authors: ['Ruth Amsel'], genre: 'Crime', year: 2016, pages: 267, copies: 1, summary: 'A village doctor writes down what her patients are not telling her.' },
  { title: 'Bread for Beginners', authors: ['Luca Ferri'], genre: 'Cooking', year: 2014, pages: 176, copies: 2, summary: 'Thirty loaves, from a simple tin loaf to a sourdough that takes three days.' },
  { title: 'Soup for Every Season', authors: ['Luca Ferri', 'Nora Bly'], genre: 'Cooking', year: 2019, pages: 208, copies: 1, summary: 'Sixty soups, arranged by what grows in the garden each month.' },
  { title: 'The Night Sky from Your Garden', authors: ['Ivo Brandt'], genre: 'Science', year: 2018, pages: 190, copies: 2, summary: 'What to see without a telescope, month by month.' },
  { title: 'Why Rivers Bend', authors: ['Hanne Moor'], genre: 'Science', year: 2020, pages: 224, copies: 1, summary: 'The physics of water, explained along one river.' },
  { title: 'The Fox Who Counted', authors: ['Tilly Rowe'], genre: 'Children', year: 2017, pages: 32, copies: 3, summary: 'A fox counts everything in the forest and finds that something is missing.' },
  { title: 'The Fox Who Forgot', authors: ['Tilly Rowe'], genre: 'Children', year: 2021, pages: 32, copies: 2, summary: 'The fox is back, but has forgotten the number seven.' },
  { title: 'My Grandmother Is a Pilot', authors: ['Nora Bly'], genre: 'Children', year: 2022, pages: 40, copies: 2, summary: 'Nobody at school believes it, until the day of the show.' },
  { title: 'Poems for a Long Winter', authors: ['Jonas Areli'], genre: 'Poetry', year: 2011, pages: 96, copies: 1, summary: 'Forty short poems about snow, light and waiting.' },
  { title: 'De stille haven', authors: ['Mira Holt'], genre: 'Novel', year: 2019, pages: 318, copies: 1, language: 'Dutch', summary: 'The Dutch translation of The Quiet Harbour.' },
  { title: 'Le dernier train', authors: ['Corin Dale'], genre: 'Crime', year: 2021, pages: 344, copies: 1, language: 'French', summary: 'The French translation of Night Train to Vessel Street.' },
];

export const SEED_GENRES: Record<string, string> = {
  Novel: '#7c3aed',
  Fantasy: '#0d9488',
  History: '#b45309',
  Crime: '#be123c',
  Cooking: '#ea580c',
  Science: '#2563eb',
  Children: '#ca8a04',
  Poetry: '#db2777',
};

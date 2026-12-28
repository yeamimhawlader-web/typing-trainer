/**
 * The quotes: real sentences from real books, each with who wrote it and where.
 *
 * Typing words from a list is not what typing is. What people type has capitals,
 * commas, apostrophes, speech marks and the odd figure in it, in the order a
 * sentence puts them, and that is what these are for.
 *
 * ## Where they come from
 *
 * Every one was cut out of the book itself, in the Project Gutenberg edition,
 * and none was written from memory or taken from a list of quotations: those
 * lists are full of things nobody said. All of the books are in the public
 * domain in the United States. To add one, copy it from the book.
 *
 * ## What was changed, and nothing else was
 *
 * - Curly quotes are straight and a dash is a hyphen with a space either side:
 *   the characters a keyboard has. The engine compares keys to characters
 *   exactly, so one nobody can type is a test nobody can finish.
 * - A sentence taken from the middle of a longer one starts with a capital and
 *   ends with a full stop.
 *
 * Old spellings are the author's own ("employ'd", "any one") and stay.
 */

export interface Quote {
  readonly text: string
  readonly author: string
  readonly work: string
  /** Whose English it is, where the author wrote in another language. */
  readonly translator?: string
}

interface Book extends Omit<Quote, 'text'> {
  readonly quotes: readonly string[]
}

/** By the author's last name, one quote to a line however long it is. */
const BOOKS: readonly Book[] = [
  {
    author: 'Louisa May Alcott',
    work: 'Little Women',
    quotes: [
      "I'm not afraid of storms, for I'm learning how to sail my ship.",
      'Have regular hours for work and play, make each day both useful and pleasant, and prove that you understand the worth of time by employing it well.',
      `"Christmas won't be Christmas without any presents," grumbled Jo, lying on the rug.`,
      "I want to do something splendid before I go into my castle, something heroic or wonderful that won't be forgotten after I'm dead. I don't know what, but I'm on the watch for it, and mean to astonish you all some day. I think I shall write books, and get rich and famous.",
    ],
  },
  {
    author: 'Marcus Aurelius',
    work: 'Meditations',
    translator: 'George Long',
    quotes: [
      'No longer talk at all about the kind of man that a good man ought to be, but be such.',
      'If it is not right, do not do it: if it is not true, do not say it.',
    ],
  },
  {
    author: 'Jane Austen',
    work: 'Pride and Prejudice',
    quotes: [
      'It is a truth universally acknowledged, that a single man in possession of a good fortune must be in want of a wife.',
      'I could easily forgive his pride, if he had not mortified mine.',
      'For what do we live, but to make sport for our neighbours, and laugh at them in our turn?',
      'There is a stubbornness about me that never can bear to be frightened at the will of others. My courage always rises with every attempt to intimidate me.',
      'I declare, after all, there is no enjoyment like reading! How much sooner one tires of anything than of a book! When I have a house of my own, I shall be miserable if I have not an excellent library.',
      'Vanity and pride are different things, though the words are often used synonymously. A person may be proud without being vain. Pride relates more to our opinion of ourselves; vanity to what we would have others think of us.',
    ],
  },
  {
    author: 'L. Frank Baum',
    work: 'The Wonderful Wizard of Oz',
    quotes: [
      'No matter how dreary and gray our homes are, we people of flesh and blood would rather live there than in any other country, be it ever so beautiful. There is no place like home.',
      'Experience is the only thing that brings knowledge, and the longer you are on earth the more experience you are sure to get.',
    ],
  },
  {
    author: 'Charlotte Brontë',
    work: 'Jane Eyre',
    quotes: [
      'I am no bird; and no net ensnares me; I am a free human being with an independent will, which I now exert to leave you.',
      'I care for myself. The more solitary, the more friendless, the more unsustained I am, the more I will respect myself.',
      'Life appears to me too short to be spent in nursing animosity or registering wrongs.',
      'There was no possibility of taking a walk that day.',
      'It is in vain to say human beings ought to be satisfied with tranquillity: they must have action; and they will make it if they cannot find it.',
      'I would always rather be happy than dignified.',
      'I remembered that the real world was wide, and that a varied field of hopes and fears, of sensations and excitements, awaited those who had courage to go forth into its expanse, to seek real knowledge of life amidst its perils.',
    ],
  },
  {
    author: 'Frances Hodgson Burnett',
    work: 'The Secret Garden',
    quotes: [
      'At first people refuse to believe that a strange new thing can be done, then they begin to hope it can be done, then they see it can be done - then it is done and all the world wonders why it was not done centuries ago.',
      'One of the strange things about living in the world is that it is only now and then one is quite sure one is going to live forever and ever and ever.',
    ],
  },
  {
    author: 'Lewis Carroll',
    work: "Alice's Adventures in Wonderland",
    quotes: [
      `"Would you tell me, please, which way I ought to go from here?" "That depends a good deal on where you want to get to," said the Cat. "I don't much care where -" said Alice. "Then it doesn't matter which way you go," said the Cat.`,
      'Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it, "and what is the use of a book," thought Alice "without pictures or conversations?"',
      '"Begin at the beginning," the King said gravely, "and go on till you come to the end: then stop."',
      "It's no use going back to yesterday, because I was a different person then.",
      `"Take some more tea," the March Hare said to Alice, very earnestly. "I've had nothing yet," Alice replied in an offended tone, "so I can't take more." "You mean you can't take less," said the Hatter: "it's very easy to take more than nothing."`,
    ],
  },
  {
    author: 'Lewis Carroll',
    work: 'Through the Looking-Glass',
    quotes: [
      "Why, sometimes I've believed as many as six impossible things before breakfast.",
      'Now, here, you see, it takes all the running you can do, to keep in the same place. If you want to get somewhere else, you must run at least twice as fast as that!',
      `"It's a poor sort of memory that only works backwards," the Queen remarked.`,
    ],
  },
  {
    author: 'Charles Dickens',
    work: 'A Tale of Two Cities',
    quotes: [
      'It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity, it was the season of Light, it was the season of Darkness, it was the spring of hope, it was the winter of despair, we had everything before us, we had nothing before us, we were all going direct to Heaven, we were all going direct the other way - in short, the period was so far like the present period, that some of its noisiest authorities insisted on its being received, for good or for evil, in the superlative degree of comparison only.',
      'A wonderful fact to reflect upon, that every human creature is constituted to be that profound secret and mystery to every other.',
      'It is a far, far better thing that I do, than I have ever done; it is a far, far better rest that I go to than I have ever known.',
    ],
  },
  {
    author: 'Charles Dickens',
    work: 'David Copperfield',
    quotes: [
      'Annual income twenty pounds, annual expenditure nineteen nineteen and six, result happiness. Annual income twenty pounds, annual expenditure twenty pounds ought and six, result misery.',
      'Whether I shall turn out to be the hero of my own life, or whether that station will be held by anybody else, these pages must show.',
      'My advice is, never do tomorrow what you can do today. Procrastination is the thief of time.',
    ],
  },
  {
    author: 'Charles Dickens',
    work: 'Great Expectations',
    quotes: [
      "Take nothing on its looks; take everything on evidence. There's no better rule.",
      'That was a memorable day to me, for it made great changes in me. But it is the same with any life. Imagine one selected day struck out of it, and think how different its course would have been.',
      'Heaven knows we need never be ashamed of our tears, for they are rain upon the blinding dust of earth, overlying our hard hearts.',
    ],
  },
  {
    author: 'Charles Dickens',
    work: 'A Christmas Carol',
    quotes: [
      'It is a fair, even-handed, noble adjustment of things, that while there is infection in disease and sorrow, there is nothing in the world so irresistibly contagious as laughter and good-humour.',
      '"I wear the chain I forged in life," replied the Ghost. "I made it link by link, and yard by yard; I girded it on of my own free will, and of my own free will I wore it."',
      'I will honour Christmas in my heart, and try to keep it all the year.',
    ],
  },
  {
    author: 'Frederick Douglass',
    work: 'Narrative of the Life of Frederick Douglass',
    quotes: [
      'You have seen how a man was made a slave; you shall see how a slave was made a man.',
    ],
  },
  {
    author: 'Arthur Conan Doyle',
    work: 'A Study in Scarlet',
    quotes: [
      "I consider that a man's brain originally is like a little empty attic, and you have to stock it with such furniture as you choose. A fool takes in all the lumber of every sort that he comes across, so that the knowledge which might be useful to him gets crowded out, or at best is jumbled up with a lot of other things so that he has a difficulty in laying his hands upon it.",
      'It is a mistake to think that that little room has elastic walls and can distend to any extent. Depend upon it there comes a time when for every addition of knowledge you forget something that you knew before.',
      'There is nothing new under the sun. It has all been done before.',
    ],
  },
  {
    author: 'Arthur Conan Doyle',
    work: 'The Adventures of Sherlock Holmes',
    quotes: [
      'You see, but you do not observe. The distinction is clear.',
      'It is a capital mistake to theorise before one has data. Insensibly one begins to twist facts to suit theories, instead of theories to suit facts.',
      "My name is Sherlock Holmes. It is my business to know what other people don't know.",
      'It has long been an axiom of mine that the little things are infinitely the most important.',
      'One night - it was on the twentieth of March, 1888 - I was returning from a journey to a patient (for I had now returned to civil practice), when my way led me through Baker Street.',
      'There is nothing more deceptive than an obvious fact.',
      'It is, of course, a trifle, but there is nothing so important as trifles.',
    ],
  },
  {
    author: 'Arthur Conan Doyle',
    work: 'The Sign of the Four',
    quotes: [
      'How often have I said to you that when you have eliminated the impossible whatever remains, however improbable, must be the truth?',
    ],
  },
  {
    author: 'Ralph Waldo Emerson',
    work: 'Essays, First Series',
    quotes: [
      'A foolish consistency is the hobgoblin of little minds, adored by little statesmen and philosophers and divines.',
      'Nothing great was ever achieved without enthusiasm.',
      'What I must do is all that concerns me, not what the people think.',
      "It is easy in the world to live after the world's opinion; it is easy in solitude to live after our own; but the great man is he who in the midst of the crowd keeps with perfect sweetness the independence of solitude.",
    ],
  },
  {
    author: 'F. Scott Fitzgerald',
    work: 'The Great Gatsby',
    quotes: [
      `In my younger and more vulnerable years my father gave me some advice that I've been turning over in my mind ever since. "Whenever you feel like criticizing anyone," he told me, "just remember that all the people in this world haven't had the advantages that you've had."`,
      'So we beat on, boats against the current, borne back ceaselessly into the past.',
      'And so with the sunshine and the great bursts of leaves growing on the trees, just as things grow in fast movies, I had that familiar conviction that life was beginning over again with the summer.',
      'I was within and without, simultaneously enchanted and repelled by the inexhaustible variety of life.',
    ],
  },
  {
    author: 'Benjamin Franklin',
    work: 'Autobiography',
    quotes: [
      'Human felicity is produced not so much by great pieces of good fortune that seldom happen, as by little advantages that occur every day.',
      'So convenient a thing is it to be a reasonable creature, since it enables one to find or make a reason for everything one has a mind to do.',
      'Resolve to perform what you ought; perform without fail what you resolve.',
      "Lose no time; be always employ'd in something useful; cut off all unnecessary actions.",
      'Let all your things have their places; let each part of your business have its time.',
    ],
  },
  {
    author: 'Kenneth Grahame',
    work: 'The Wind in the Willows',
    quotes: [
      'There is nothing - absolute nothing - half so much worth doing as simply messing about in boats.',
      'After all, the best part of a holiday is perhaps not so much to be resting yourself, as to see all the other fellows busy working.',
      'The Mole had been working very hard all the morning, spring-cleaning his little home. First with brooms, then with dusters; then on ladders and steps and chairs, with a brush and a pail of whitewash; till he had dust in his throat and eyes, and splashes of whitewash all over his black fur, and an aching back and weary arms.',
    ],
  },
  {
    author: 'Jerome K. Jerome',
    work: 'Three Men in a Boat',
    quotes: [
      'I like work: it fascinates me. I can sit and look at it for hours. I love to keep it by me: the idea of getting rid of it nearly breaks my heart.',
      "I can't sit still and see another man slaving and working. I want to get up and superintend, and walk round with my hands in my pockets, and tell him what to do.",
      'It is a most extraordinary thing, but I never read a patent medicine advertisement without being impelled to the conclusion that I am suffering from the particular disease therein dealt with in its most virulent form.',
      'Let your boat of life be light, packed with only what you need - a homely home and simple pleasures, one or two friends, worth the name, someone to love and someone to love you, a cat, a dog, and a pipe or two, enough to eat and enough to wear, and a little more than enough to drink; for thirst is a dangerous thing.',
      'Everything has its drawbacks, as the man said when his mother-in-law died, and they came down upon him for the funeral expenses.',
      "We must not think of the things we could do with, but only of the things that we can't do without.",
    ],
  },
  {
    author: 'Jack London',
    work: 'The Call of the Wild',
    quotes: [
      'There is an ecstasy that marks the summit of life, and beyond which life cannot rise.',
      'Buck did not read the newspapers, or he would have known that trouble was brewing, not alone for himself, but for every tide-water dog, strong of muscle and with warm, long hair, from Puget Sound to San Diego.',
    ],
  },
  {
    author: 'Herman Melville',
    work: 'Moby-Dick',
    quotes: [
      'Call me Ishmael. Some years ago - never mind how long precisely - having little or no money in my purse, and nothing particular to interest me on shore, I thought I would sail about a little and see the watery part of the world.',
      "I know not all that may be coming, but be it what it will, I'll go to it laughing.",
      'It is not down in any map; true places never are.',
      'Ignorance is the parent of fear.',
    ],
  },
  {
    author: 'L. M. Montgomery',
    work: 'Anne of Green Gables',
    quotes: [
      "I'm so glad I live in a world where there are Octobers.",
      "Isn't it nice to think that tomorrow is a new day with no mistakes in it yet?",
      "Kindred spirits are not so scarce as I used to think. It's splendid to find out there are so many of them in the world.",
      "Isn't it splendid to think of all the things there are to find out about? It just makes me feel glad to be alive - it's such an interesting world. It wouldn't be half so interesting if we knew all about everything, would it?",
      "It's been my experience that you can nearly always enjoy things if you make up your mind firmly that you will.",
    ],
  },
  {
    author: 'Mary Shelley',
    work: 'Frankenstein',
    quotes: [
      'Nothing is so painful to the human mind as a great and sudden change.',
      'Beware, for I am fearless and therefore powerful.',
      'Nothing contributes so much to tranquillise the mind as a steady purpose - a point on which the soul may fix its intellectual eye.',
      'Life, although it may only be an accumulation of anguish, is dear to me, and I will defend it.',
    ],
  },
  {
    author: 'Robert Louis Stevenson',
    work: 'The Strange Case of Dr. Jekyll and Mr. Hyde',
    quotes: [
      '"If he be Mr. Hyde," he had thought, "I shall be Mr. Seek."',
    ],
  },
  {
    author: 'Bram Stoker',
    work: 'Dracula',
    quotes: [
      'Left Munich at 8:35 P. M., on 1st May, arriving at Vienna early next morning; should have arrived at 6:46, but train was an hour late.',
      'We learn from failure, not from success!',
      "I have learned not to think little of any one's belief, no matter how strange it be.",
      'There are darknesses in life, and there are lights; you are one of the lights.',
    ],
  },
  {
    author: 'Henry David Thoreau',
    work: 'Walden',
    quotes: [
      'I went to the woods because I wished to live deliberately, to front only the essential facts of life, and see if I could not learn what it had to teach, and not, when I came to die, discover that I had not lived.',
      'If a man does not keep pace with his companions, perhaps it is because he hears a different drummer. Let him step to the music which he hears, however measured or far away.',
      'The mass of men lead lives of quiet desperation.',
      'Our life is frittered away by detail.',
      'If you have built castles in the air, your work need not be lost; that is where they should be. Now put the foundations under them.',
      'I learned this, at least, by my experiment; that if one advances confidently in the direction of his dreams, and endeavors to live the life which he has imagined, he will meet with a success unexpected in common hours.',
      'However mean your life is, meet it and live it; do not shun it and call it hard names. It is not so bad as you are. It looks poorest when you are richest.',
      'Things do not change; we change.',
      'I had three chairs in my house; one for solitude, two for friendship, three for society.',
    ],
  },
  {
    author: 'Mark Twain',
    work: 'The Adventures of Tom Sawyer',
    quotes: [
      'He had discovered a great law of human action, without knowing it - namely, that in order to make a man or a boy covet a thing, it is only necessary to make the thing difficult to attain.',
      'If he had been a great and wise philosopher, like the writer of this book, he would now have comprehended that Work consists of whatever a body is obliged to do, and that Play consists of whatever a body is not obliged to do.',
    ],
  },
  {
    author: 'Mark Twain',
    work: 'Adventures of Huckleberry Finn',
    quotes: [
      "You don't know about me without you have read a book by the name of The Adventures of Tom Sawyer; but that ain't no matter. That book was made by Mr. Mark Twain, and he told the truth, mainly.",
      "We said there warn't no home like a raft, after all. Other places do seem so cramped up and smothery, but a raft don't. You feel mighty free and easy and comfortable on a raft.",
      "That is just the way with some people. They get down on a thing when they don't know nothing about it.",
      "It's lovely to live on a raft. We had the sky up there, all speckled with stars, and we used to lay on our backs and look up at them, and discuss about whether they was made or only just happened.",
    ],
  },
  {
    author: 'Jules Verne',
    work: 'Around the World in Eighty Days',
    translator: 'George M. Towle',
    quotes: [
      'A well-used minimum suffices for everything.',
      'What had he really gained by all this trouble? What had he brought back from this long and weary journey? Nothing, say you? Perhaps so; nothing but a charming woman, who, strange as it may appear, made him the happiest of men! Truly, would you not for less than that make the tour around the world?',
      'I will bet twenty thousand pounds against anyone who wishes that I will make the tour of the world in eighty days or less; in nineteen hundred and twenty hours, or a hundred and fifteen thousand two hundred minutes.',
      'Mr. Phileas Fogg lived, in 1872, at No. 7, Saville Row, Burlington Gardens, the house in which Sheridan died in 1814.',
    ],
  },
  {
    author: 'Booker T. Washington',
    work: 'Up from Slavery',
    quotes: [
      'I have learned that success is to be measured not so much by the position that one has reached in life as by the obstacles which he has overcome while trying to succeed.',
      'I have begun everything with the idea that I could succeed, and I never had much patience with the multitudes of people who are always ready to explain why one cannot succeed.',
      'The happiest people are those who do the most for others.',
      'Nothing ever comes to me, that is worth having, except as the result of hard work.',
    ],
  },
  {
    author: 'H. G. Wells',
    work: 'The Time Machine',
    quotes: [
      'It is a law of nature we overlook, that intellectual versatility is the compensation for change, danger, and trouble.',
      'Nature never appeals to intelligence until habit and instinct are useless. There is no intelligence where there is no change and no need of change.',
      'There is no difference between Time and any of the three dimensions of Space except that our consciousness moves along it.',
    ],
  },
  {
    author: 'H. G. Wells',
    work: 'The War of the Worlds',
    quotes: [
      "No one would have believed in the last years of the nineteenth century that this world was being watched keenly and closely by intelligences greater than man's and yet as mortal as his own; that as men busied themselves about their various concerns they were scrutinised and studied, perhaps almost as narrowly as a man with a microscope might scrutinise the transient creatures that swarm and multiply in a drop of water.",
    ],
  },
  {
    author: 'Oscar Wilde',
    work: 'The Picture of Dorian Gray',
    quotes: [
      'Nowadays people know the price of everything and the value of nothing.',
      'Experience was of no ethical value. It was merely the name men gave to their mistakes.',
      'The books that the world calls immoral are books that show the world its own shame.',
      'There is only one thing in the world worse than being talked about, and that is not being talked about.',
      'To define is to limit.',
    ],
  },
  {
    author: 'Oscar Wilde',
    work: 'The Importance of Being Earnest',
    quotes: [
      'The truth is rarely pure and never simple. Modern life would be very tedious if it were either, and modern literature a complete impossibility!',
      'I never travel without my diary. One should always have something sensational to read in the train.',
      'Memory, my dear Cecily, is the diary that we all carry about with us.',
      'I hope you have not been leading a double life, pretending to be wicked and being really good all the time. That would be hypocrisy.',
    ],
  },
]

export const QUOTES: readonly Quote[] = BOOKS.flatMap(({ quotes, ...source }) =>
  quotes.map((text) => ({ text, ...source })),
)

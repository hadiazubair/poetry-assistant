// Global variables
let wordList = []; // Will hold the list of words loaded from the wordlist.txt
let input, rhymeBtn, syllableBtn, allitBtn, meterBtn, outputDiv; // UI elements

// preload() loads the wordlist before the sketch starts
function preload() {
  // Load the wordlist from assets/wordlist.txt
  wordList = loadStrings('assets/wordlist.txt', 
    list => console.log(`Loaded ${list.length} words.`), 
    err => console.error('Word list failed to load', err)
  );
}

// Setup the UI and buttons
function setup() {
  noCanvas(); // No need for drawing canvas for this tool

  // Create the page header
  createElement('h1', 'Poetry Assistant (p5.js)').style('margin-bottom', '20px');

  // Input box for user text
  input = createInput().attribute('placeholder', 'Enter a word or phrase');
  input.style('width', '300px');

  // Create buttons and link them to handlers
  rhymeBtn = createButton('Find Rhymes');
  rhymeBtn.mousePressed(handleFindRhymes);

  syllableBtn = createButton('Estimate Syllables');
  syllableBtn.mousePressed(handleEstimate);

  allitBtn = createButton('Check Alliteration');
  allitBtn.mousePressed(handleAlliteration);

  meterBtn = createButton('Check Meter');
  meterBtn.mousePressed(checkMeter);

  // Output area to display results
  outputDiv = createDiv('').id('output');
}

// Find and display rhymes for the input word
function handleFindRhymes() {
  const word = input.value().trim().toLowerCase();
  if (!word) {
    outputDiv.html('<p>Please enter a word.</p>');
    return;
  }

  // Get the last 3 letters to use as a rhyme suffix
  const suffix = word.slice(-3);

  // Filter the word list for matches
  const rhymes = wordList
    .map(w => w.toLowerCase())
    .filter(w => w !== word && w.endsWith(suffix));

  // Display the results
  if (rhymes.length > 0) {
    outputDiv.html(`<h3>Rhymes for "${word}":</h3><ul>${rhymes.map(w => `<li>${w}</li>`).join('')}</ul>`);
  } else {
    outputDiv.html(`<p>No rhymes found for "${word}".</p>`);
  }
}

// Estimate and display syllables for the input word
function handleEstimate() {
  const word = input.value().trim().toLowerCase();
  if (!word) {
    outputDiv.html('<p>Please enter a word.</p>');
    return;
  }

  const syllables = countSyllables(word);

  // Display syllable count
  outputDiv.html(`
    <h3>Rhythm Analysis</h3>
    <p><strong>Word:</strong> ${word}</p>
    <p><strong>Estimated Syllables:</strong> ${syllables}</p>
  `);
}

// Check and display alliteration groups in the input phrase
function handleAlliteration() {
  const text = input.value().trim().toLowerCase();
  if (!text) {
    outputDiv.html('<p>Please enter a phrase.</p>');
    return;
  }

  // Remove punctuation and split into words
  const words = text.replace(/[^\w\s]/g, '').split(/\s+/);
  const groups = {}; // Object to hold groups of words by first letter

  // Group words by first letter
  words.forEach(word => {
    if (word.length > 0) {
      const first = word[0];
      if (!groups[first]) groups[first] = [];
      groups[first].push(word);
    }
  });

  // Filter to only groups with more than 1 word
  const filtered = Object.entries(groups).filter(([_, group]) => group.length > 1);

  // Display results
  if (filtered.length > 0) {
    outputDiv.html(`<h3>Alliteration Groups:</h3><ul>${
      filtered.map(([letter, words]) => `<li><strong>${letter.toUpperCase()}</strong>: ${words.join(', ')}</li>`).join('')
    }</ul>`);
  } else {
    outputDiv.html('<p>No alliteration found.</p>');
  }
}

// Estimate meter pattern of a full line
function checkMeter() {
  const text = input.value().trim().toLowerCase();
  if (!text) {
    outputDiv.html('<p>Please enter a line of poetry.</p>');
    return;
  }

  // Clean and split input into words
  const words = text.replace(/[^\w\s]/g, '').split(/\s+/);
  let totalSyllables = 0;
  let pattern = ''; // Will store ˘ and ¯ symbols

  // Go through each word
  for (let i = 0; i < words.length; i++) {
    const syllables = countSyllables(words[i]);

    // Alternate between unstressed and stressed
    for (let j = 0; j < syllables; j++) {
      const isEven = (totalSyllables + j) % 2 === 0;
      pattern += isEven ? '˘ ' : '¯ ';
    }

    totalSyllables += syllables;
  }

  // Show pattern
  outputDiv.html(`
    <h3>Meter Estimation</h3>
    <p><strong>Line:</strong> ${text}</p>
    <p><strong>Total Syllables:</strong> ${totalSyllables}</p>
    <p><strong>Estimated Pattern:</strong><br><code>${pattern.trim()}</code></p>
    <small>(˘ = unstressed, ¯ = stressed — simplified meter)</small>
  `);
}

// Estimate syllables in a word using vowel group patterns
function countSyllables(word) {
  if (word.length <= 3) return 1;

  // Remove common non-syllable endings and leading 'y'
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  word = word.replace(/^y/, '');

  // Count vowel groupings
  const syllables = word.match(/[aeiouy]{1,2}/g);
  return syllables ? syllables.length : 1;
}

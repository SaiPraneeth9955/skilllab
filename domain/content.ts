export const paths = [
  {
    id: "html",
    name: "HTML",
    description:
      "Structure a page, connect labels and choose controls with clear names.",
    modules: ["Document structure", "Forms and controls"],
  },
  {
    id: "css",
    name: "CSS",
    description: "Target elements and arrange them across screen sizes.",
    modules: ["Selectors and spacing", "Adaptive layouts"],
  },
  {
    id: "js",
    name: "JavaScript",
    description: "Transform values and model changes in a small interface.",
    modules: ["Functions and arrays", "DOM and events"],
  },
  {
    id: "challenge",
    name: "Challenge",
    description: "Combine markup, styling and a click handler in a counter.",
    modules: ["Build a counter"],
  },
] as const;
export type PathId = (typeof paths)[number]["id"];
export const separator = "\n---\n";
export type Lesson = {
  id: string;
  path: PathId;
  title: string;
  minutes: number;
  difficulty: "Beginner" | "Intermediate";
  objective: string;
  explanation: string;
  example: string;
  task: string;
  starter: string;
  hints: [string, string];
};
export const lessons: Lesson[] = [
  {
    id: "landmarks",
    path: "html",
    title: "Page landmarks",
    minutes: 6,
    difficulty: "Beginner",
    objective: "Identify the main story and give it a heading.",
    explanation:
      "A screen reader can jump to the main landmark to bypass repeated navigation. Keep the unique content inside main. A heading then gives the reader a name for the page. A styled paragraph may look like a heading, but it does not enter the heading outline.",
    example: "<main><h1>Garden journal</h1><p>First sprouts</p></main>",
    task: "Place an h1 with the text Field notes inside main.",
    starter: "<div>Field notes</div>",
    hints: [
      "Use the landmark that holds the central content.",
      "Replace div with main and wrap the words in h1.",
    ],
  },
  {
    id: "lists",
    path: "html",
    title: "Ordered steps",
    minutes: 5,
    difficulty: "Beginner",
    objective: "Choose a list that preserves a sequence.",
    explanation:
      "A recipe changes when its steps move. An ordered list carries that meaning even when a stylesheet hides the numbers. Each step belongs in its own li. For a collection of interchangeable items, use an unordered list instead.",
    example: "<ol><li>Measure</li><li>Pour</li></ol>",
    task: "Create an ordered list with two steps, Wash followed by Dry.",
    starter: "<ul><li>Wash</li><li>Dry</li></ul>",
    hints: [
      "The order matters here.",
      "Use ol as the parent of both li elements.",
    ],
  },
  {
    id: "labels",
    path: "html",
    title: "Form labels",
    minutes: 9,
    difficulty: "Beginner",
    objective: "Connect a visible label to an email field.",
    explanation:
      "A placeholder disappears when typing begins. A real label stays visible and supplies a name for assistive technology. Match its for attribute to a unique input id. Clicking the label now focuses the field. The email input type also gives browsers a hint about the expected format.",
    example: '<form><label for="city">City</label><input id="city"></form>',
    task: "Inside a form, link the label Email to an email input using for and id.",
    starter: '<form><label>Email</label><input type="email"></form>',
    hints: [
      "Give the input a unique id.",
      "Use the same identifier in the label’s for attribute.",
    ],
  },
  {
    id: "buttons",
    path: "html",
    title: "Action buttons",
    minutes: 6,
    difficulty: "Beginner",
    objective: "Choose a keyboard-operable control for an action.",
    explanation:
      "A native button supports focus and keyboard activation. Its text describes what happens when it is activated. Inside a form the default action can submit the form, so set type to button for a local action such as saving an unfinished note.",
    example: '<button type="button">Add note</button>',
    task: "Create a button named Save with type button.",
    starter: "<span>Save</span>",
    hints: [
      "Use a native button element.",
      'Add type="button" to the opening tag.',
    ],
  },
  {
    id: "selectors",
    path: "css",
    title: "Selectors",
    minutes: 7,
    difficulty: "Beginner",
    objective: "Target a class without changing every paragraph.",
    explanation:
      "A class selector begins with a dot and matches every element carrying that class. The declaration inside the braces gives a property and a value. A second declaration for the same property in the same rule overrides the first. Compare the notice with the ordinary text in the preview.",
    example: ".title { color: #353535; }",
    task: "Set the color of .notice to #0055aa.",
    starter: ".notice { color: #333; }",
    hints: [
      "Keep the class selector.",
      "Replace the color value with #0055aa.",
    ],
  },
  {
    id: "toolbar",
    path: "css",
    title: "Flexbox spacing",
    minutes: 8,
    difficulty: "Beginner",
    objective: "Align controls and control the space between them.",
    explanation:
      "A flex container arranges its children along a line. Set gap on the parent to put space between adjacent items while keeping the outer edges flush. In the default row direction, align-items adjusts vertical alignment. Try changing the gap and compare the buttons in the preview.",
    example: ".actions { display: flex; gap: 8px; }",
    task: "Use a flex row and leave 16px between the two buttons.",
    starter:
      ".toolbar {\n  display: flex;\n  gap: 12px;\n  align-items: center;\n}",
    hints: [
      "The gap belongs to the toolbar.",
      "Set gap to 16px and keep display: flex.",
    ],
  },
  {
    id: "grid",
    path: "css",
    title: "Grid tracks",
    minutes: 10,
    difficulty: "Intermediate",
    objective: "Divide available space into equal columns.",
    explanation:
      "Grid sizes tracks before placing children into them. Two 1fr tracks divide the available width equally after the gap is removed. For repeated sizes, repeat lets you name the count once. Resize the preview and watch both columns grow together.",
    example: ".tiles { display: grid; grid-template-columns: repeat(3, 1fr); }",
    task: "Make .gallery a grid with two equal 1fr columns.",
    starter: ".gallery { display: grid; grid-template-columns: 1fr; }",
    hints: [
      "Define the tracks on the parent.",
      "Use grid-template-columns: 1fr 1fr or repeat(2, 1fr).",
    ],
  },
  {
    id: "responsive",
    path: "css",
    title: "Responsive layouts",
    minutes: 10,
    difficulty: "Intermediate",
    objective: "Fit a narrow screen while limiting the reading width.",
    explanation:
      "A fixed 480px panel can extend past the edge of a narrow screen. A percentage width follows the containing block. A maximum width caps the panel on wider screens. Compare the two preview sizes to see where the cap takes effect.",
    example: ".story { width: 100%; max-width: 640px; }",
    task: "Give .panel a width of 100% and a maximum width of 480px.",
    starter: ".panel { width: 480px; }",
    hints: [
      "Separate the flexible size from the upper bound.",
      "Use width: 100% and max-width: 480px.",
    ],
  },
  {
    id: "functions",
    path: "js",
    title: "Function inputs",
    minutes: 8,
    difficulty: "Beginner",
    objective: "Return a value calculated from a parameter.",
    explanation:
      "An arrow function names an input before the arrow and describes the result after it. The parameter is a placeholder for a new value on every call. A constant can match one example by chance. Here the checker tries several inputs including zero and negative numbers.",
    example: "size => size + 1",
    task: "Write an arrow function that doubles its input.",
    starter: "n => n + 1",
    hints: [
      "Use the parameter on the right side.",
      "Multiply the input by 2 or add it to itself.",
    ],
  },
  {
    id: "arrays",
    path: "js",
    title: "Filtering arrays",
    minutes: 10,
    difficulty: "Intermediate",
    objective: "Keep only array entries that satisfy a condition.",
    explanation:
      "Filter asks a predicate about each item. A true answer keeps the item and a false answer removes it from the new array. Duplicate values retain their order. Think about the boundary at zero before choosing the comparison operator.",
    example: "scores => scores.filter(n => n >= 10)",
    task: "Return only positive numbers from items. Exclude zero.",
    starter: "items => items.filter(n => n >= 0)",
    hints: ["Use a strict comparison.", "The predicate can be n => n > 0."],
  },
  {
    id: "dom",
    path: "js",
    title: "DOM text",
    minutes: 7,
    difficulty: "Beginner",
    objective: "Update a text node through a known element reference.",
    explanation:
      "A DOM reference identifies a specific element. Setting textContent replaces the element’s children with plain text. Angle brackets in text stay visible as characters. This exercise supplies a virtual element called label so you can practice the assignment safely.",
    example: 'label.textContent = "Waiting"',
    task: "Set label.textContent to Ready.",
    starter: 'label.textContent = "Waiting"',
    hints: [
      "Use the supplied label reference.",
      'Assign the quoted string "Ready" to textContent.',
    ],
  },
  {
    id: "events",
    path: "js",
    title: "Click handlers",
    minutes: 10,
    difficulty: "Intermediate",
    objective: "Register a callback that changes a counter.",
    explanation:
      "Registration associates a callback with an event type. The callback runs when the event occurs. A counter initialized at zero should reach three after three clicks. Use the preview’s simulated click control to inspect each transition.",
    example: 'button.addEventListener("click", () => { count += 2 })',
    task: "Listen for click on button and add one to count per click.",
    starter: 'button.addEventListener("click", () => { count += 2 })',
    hints: ["The event name is click.", "Change the increment to count += 1."],
  },
  {
    id: "counter",
    path: "challenge",
    title: "Build a counter",
    minutes: 15,
    difficulty: "Intermediate",
    objective: "Connect a named button, its style and a numeric text update.",
    explanation:
      "The button supplies the action and the output shows the result. The style targets the button id. Text read from the output is a string, so convert it to a number before adding one. The lab models the add and total references and lets you simulate clicks.",
    example: "total.textContent = Number(total.textContent) + 1",
    task: "Create a button with id add and type button, an output with id total starting at 0, and a #add rule with color #0055aa. Increment total on each click.",
    starter: [
      '<button id="add" type="button">Add</button><output id="total">0</output>',
      "#add { color: #333; }",
      'add.addEventListener("click", () => total.textContent = Number(total.textContent) + 2)',
    ].join(separator),
    hints: [
      "Check the CSS id selector and the event name.",
      "Set #add to color #0055aa and add 1 to Number(total.textContent).",
    ],
  },
];
export const lessonById = (id: string) =>
  lessons.find((lesson) => lesson.id === id);
export const moduleFor = (lesson: Lesson) =>
  Math.floor(
    lessons.filter((item) => item.path === lesson.path).indexOf(lesson) / 2,
  );

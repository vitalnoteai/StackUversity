import { panel, type Module } from "./model.ts";

export const portfolio: Module[] = [
  {
    chapter: "Design a page and label its content",
    lessons: [
      panel({
        key: "figma-layout",
        tool: "figma",
        title: "Lay out a project card",
        goal: "Use a frame and Auto layout to space two layers.",
        idea: "A frame in Figma holds pieces of a design. Auto layout arranges those pieces and can make the frame grow to fit them. A row places items side by side. A column stacks them. Add the gap once between two items and count padding on both outside edges.",
        why: "In Figma a frame contains layers such as a heading and a button. Select the frame and add Auto layout. Direction controls whether the layers sit in a row or a column. Gap sets the space between them. Padding sets the space at the edges.",
        fields: [
          [
            "Direction",
            "The two layers are each 20 pixels tall and 80 pixels wide.",
            ["Column", "Row"],
          ],
          [
            "Gap",
            "The space between the two layers in pixels.",
            ["4", "8", "16"],
          ],
          [
            "Padding",
            "The same space is applied to all four edges.",
            ["0", "8", "16"],
          ],
        ],
        demo: ["Column", "8", "0"],
        compare: [
          1,
          "16",
          "Only the gap between layers grows. The frame gets eight pixels taller.",
        ],
        practice:
          "Switch to a row, then increase padding. Check the width and height after each edit.",
        tip: "Use the same spacing steps across cards so a later style change is predictable.",
        trap: "One gap separates two layers, while the frame has two outer edges on each axis.",
        predict: [
          ["Column", "4", "0"],
          "What is the frame height in pixels? Enter a number.",
          "44",
        ],
        change:
          "Stack the layers vertically with a 16 pixel gap and 8 pixels of padding. The frame should grow with its text.",
        start: ["Row", "4", "0"],
        hint: "Add padding at both edges. Increase only the space between the items with Gap.",
        expected: ["Width 96 px · Height 72 px", "Width 96 px · Height 92 px"],
        needs: ["daily-report"],
        context:
          "The frame hugs two layers. Each starts at 80 pixels wide and 20 pixels high. There is one gap between them and padding on each outer edge.",
        run: ([dir, g, p], k) => {
          const h = 20 + k * 10,
            w = 80;
          return (
            "Width " +
            ((dir === "Row" ? 2 * w + Number(g) : w) + 2 * Number(p)) +
            " px · Height " +
            ((dir === "Column" ? 2 * h + Number(g) : h) + 2 * Number(p)) +
            " px"
          );
        },
      }),
      panel({
        key: "figma-component",
        tool: "figma",
        title: "Change two instances together",
        goal: "Reuse one button design in more than one place.",
        idea: "A component is a design you expect to reuse, such as a button. Each linked copy is an instance. If you change the padding on the main component, its linked buttons can inherit that change together. A detached button keeps its own settings, so check the links before editing the design.",
        why: "A main component is a reusable design. Drag an instance from Assets for each use. Linked instances inherit the main component’s changes. Detaching an instance stops that link. This lab starts with two buttons at 8 pixels of padding.",
        fields: [
          [
            "First button",
            "Linked buttons follow the main component.",
            ["Instance", "Detached"],
          ],
          [
            "Second button",
            "A detached copy keeps its initial padding.",
            ["Instance", "Detached"],
          ],
          [
            "Main padding",
            "Edit this once to update every linked instance.",
            ["8", "12", "16"],
          ],
        ],
        demo: ["Instance", "Detached", "12"],
        compare: [
          1,
          "Instance",
          "The second button now receives the change from the main component.",
        ],
        practice:
          "Make both buttons instances. Try all three padding values and watch both results.",
        tip: "Edit the shared property on the main component when the change belongs everywhere.",
        trap: "Two identical-looking layers may have different relationships to the original.",
        predict: [
          ["Detached", "Instance", "16"],
          "What is the first button’s padding in pixels?",
          "8",
        ],
        change:
          "Make both buttons inherit 16 pixels of padding by changing the main component. Keep the relationship intact for future changes.",
        start: ["Detached", "Instance", "8"],
        hint: "Both buttons must still be instances.",
        expected: [
          "Button 1 · 16 px\nButton 2 · 16 px",
          "Button 1 · 20 px\nButton 2 · 20 px",
        ],
        needs: ["figma-layout"],
        context:
          "Two practice buttons start with 8 pixels of padding. Check whether each is still connected to the main component.",
        run: ([a, b, p], k) =>
          [a, b]
            .map(
              (x, i) =>
                "Button " +
                (i + 1) +
                " · " +
                (x === "Instance" ? (k ? 20 : p) : 8) +
                " px",
            )
            .join("\n"),
      }),
      {
        key: "headline",
        tool: "html",
        title: "Give the page a heading",
        goal: "Use HTML tags to identify titles and paragraphs.",
        idea: "HTML tells the browser what each piece of a page represents. An opening tag starts an element and a closing tag ends it. In `<h1>Sam</h1>`, the two tags tell the browser that Sam is the main heading. Use `<p>` and `</p>` around a paragraph of ordinary text.",
        why: "HTML describes the meaning of content. An opening tag starts an element. A closing tag repeats the name after a slash. The browser turns the words between these tags into a page.",
        parts: [
          [
            "<h1>Sam</h1>\n",
            "Title",
            "Angle brackets surround the tag name. h1 identifies the main heading, and </h1> closes it.",
          ],
          [
            "<p>Developer</p>",
            "Paragraph",
            "p groups ordinary text. Each element has its own opening and closing tags.",
          ],
        ],
        output: "Sam\nDeveloper",
        compare: [
          "<h1>Mia</h1>\n<p>Developer</p>",
          "Mia\nDeveloper",
          "Changing the heading text leaves the paragraph alone.",
        ],
        tryIt:
          "Replace the name with your own or a fictional name. Add a second paragraph below the first.",
        tip: "Use one clear main title to tell visitors what the page is about.",
        trap: "A closing tag has a forward slash before its name.",
        prediction: [
          "<h1>My work</h1>\n<p>Two projects</p>",
          "What words are in the main heading?",
          "My work",
        ],
        starter: "<p>Portfolio</p>\n<p>Recent work</p>",
        change:
          "Give the page a main heading reading Portfolio and a paragraph reading Recent work. Use one element for each.",
        hint: "Both elements currently have the same job. Change the opening and closing tags of the title.",
        lab: {
          kind: "html",
          cases: [
            {
              before: "",
              want: "Portfolio\nRecent work",
              after: 'return [text(one("h1")),text(one("p"))].join("\\n")',
            },
            {
              before: "",
              want: "1 1",
              after: 'return all("h1").length+" "+all("p").length',
            },
          ],
          observe: 'return all("h1,p").map(text).join("\\n")',
        },
        needs: ["figma-component"],
      },
      {
        key: "landmarks",
        tool: "html",
        title: "Give the page a structure",
        goal: "Nest related content inside a main region and a section.",
        idea: "A page has an outline. The `<main>` element contains its main content. Give the page an `<h1>` heading and use an `<h2>` heading to introduce a section inside it. Close the inner section before closing the main area so the browser can tell which pieces belong together.",
        why: "Some tags describe regions. Place the main content in main. Use section for a named group inside it. A second-level heading, h2, introduces one section under the h1 title.",
        parts: [
          ["<main>\n", "Start", "Begin the central part of this page."],
          [
            "  <h1>Work</h1>\n",
            "Title",
            "The title is inside main. Leading spaces make that relationship easy to see.",
          ],
          ["  <section>\n", "Group", "Open one group of related content."],
          [
            "    <h2>Photos</h2>\n",
            "Subtitle",
            "This name belongs to the section.",
          ],
          ["  </section>\n", "Close group", "Close the inner element first."],
          [
            "</main>",
            "Close main",
            "All of the central content is now inside main.",
          ],
        ],
        output: "Work\nPhotos",
        compare: [
          "<main>\n  <h1>Work</h1>\n  <section>\n    <h2>Software</h2>\n  </section>\n</main>",
          "Work\nSoftware",
          "The subtitle changes while the main heading stays in place.",
        ],
        tryIt:
          "Add another section with a second h2. Compare the two headings in the rendered page.",
        tip: "Structure helps visitors who navigate by regions or headings.",
        trap: "Closing main before the section puts that group outside the main content.",
        prediction: [
          "<main><h1>Profile</h1><section><h2>Apps</h2></section></main>",
          "What is the section heading?",
          "Apps",
        ],
        starter:
          "<main><h1>Profile</h1></main>\n<section><h2>Projects</h2></section>",
        change:
          "Place the Projects section inside main, after the existing h1. Keep the two heading levels.",
        hint: "Close the inner section before closing the outer region.",
        lab: {
          kind: "html",
          cases: [
            {
              before: "",
              want: "Profile",
              after: 'return text(one("main > h1"))',
            },
            {
              before: "",
              want: "Projects",
              after: 'return text(one("main > h1 + section > h2"))',
            },
          ],
          observe: 'return all("h1,h2").map(text).join("\\n")',
        },
        needs: ["headline"],
      },
      {
        key: "anchor",
        tool: "html",
        title: "Jump to a section with a link",
        goal: "Connect a link to an element on the same page.",
        idea: "A link needs a label and a destination. The text between `<a>` and `</a>` is what the visitor selects. A destination beginning with `#` points to an element on this page. For example, `href=\"#work\"` looks for the element with `id=\"work\"`.",
        why: "An attribute supplies extra information inside an opening tag. id gives an element a unique name. href is a destination. A leading # refers to an id on this page. Links with a destination are keyboard accessible.",
        parts: [
          [
            '<a href="#work">View work</a>\n',
            "Link",
            "a starts the link. Use spaces between the tag name and its attributes. Quoted text after href= names the destination. The visible label is outside the angle brackets.",
          ],
          [
            '<section id="work">\n',
            "Target",
            "The id value has no #. It must match the part after # exactly.",
          ],
          [
            "  <h2>My projects</h2>\n",
            "Content",
            "Visitors land on this group when they follow the link.",
          ],
          ["</section>", "End", "Close the region after all its content."],
        ],
        output: "View work → #work",
        compare: [
          '<a href="#work">Explore</a>\n<section id="work">\n  <h2>My projects</h2>\n</section>',
          "Explore → #work",
          "Only the label changes. Following the link still targets work.",
        ],
        tryIt:
          "Change the id and link together to samples. Use Tab to focus the link in the preview. Press Enter to follow it.",
        tip: "Use a link label that makes sense on its own.",
        trap: "A missing # turns the same text into a relative URL rather than a page location.",
        prediction: [
          '<a href="#about">Read more</a>',
          "What is the href value, including its first character?",
          "#about",
        ],
        starter:
          '<a href="#about">Projects</a>\n<section id="projects"><h2>My work</h2></section>',
        change:
          "Make the link labeled Projects point to the projects section. Keep one section with that id and the heading My work.",
        hint: "The link and section need the same name. Only one of them uses the #.",
        lab: {
          kind: "html",
          cases: [
            {
              before: "",
              want: "Projects → #projects",
              after:
                'const a=one("a");return text(a)+" → "+a.getAttribute("href")',
            },
            {
              before: "",
              want: "My work",
              after:
                'return all("#projects").length===1&&one("a").tabIndex===0?text(one("section#projects h2")):"Check target"',
            },
          ],
          observe: 'return text(one("a"))+" → "+one("a")?.getAttribute("href")',
        },
        needs: ["landmarks"],
      },
      {
        key: "label-input",
        tool: "html",
        title: "Label an input and a button",
        goal: "Make a field understandable and keyboard accessible.",
        idea: "A form field needs a name people can see and a way for the browser to connect that name to the field. Put the visible text inside a `label`. Match its `for` value to the input’s `id`. Select the label to check whether the cursor moves into the right field.",
        why: "A label tells people what to enter. Its for attribute connects it to the matching input id. A button is an action that can be activated by a mouse or keyboard.",
        parts: [
          [
            '<label for="name">Name</label>\n',
            "Label",
            "Choose a descriptive visible name and set for to the field’s id.",
          ],
          [
            '<input id="name">\n',
            "Field",
            "input is a single element with no closing tag. Its value starts empty.",
          ],
          [
            "<button>Save</button>",
            "Button",
            "The text between the button tags names the action. We will connect behavior later.",
          ],
        ],
        output: "Name · Save",
        compare: [
          '<label for="name">Name</label>\n<input id="name">\n<button>Update</button>',
          "Name · Update",
          "Only the button’s action label changes.",
        ],
        tryIt:
          "Click the label and see the cursor move into the input. Change only the for value and try again.",
        tip: "Check every interactive control with Tab.",
        trap: "Placeholder text disappears after typing. Keep a visible label.",
        prediction: [
          '<label for="city">Location</label><input id="city">',
          "What id is the label connected to?",
          "city",
        ],
        starter:
          '<label for="wrong">Search</label>\n<input id="query">\n<button>Find</button>',
        change:
          "Connect the Search label to the field whose id is query. Keep the button labeled Find.",
        hint: "The for value should match the id without a hash.",
        lab: {
          kind: "html",
          cases: [
            {
              before: "",
              want: "Search",
              after: 'return text(one("input#query")?.labels[0])',
            },
            {
              before: "",
              want: "Find",
              after: 'return text(one("button"))',
            },
          ],
          observe: 'return text(one("label"))+" · "+text(one("button"))',
        },
        needs: ["anchor"],
      },
      {
        key: "keyboard-path",
        tool: "html",
        title: "Make a page usable by keyboard",
        goal: "Give the visitor a predictable way to reach links and buttons.",
        idea: "Some visitors move through a page using Tab and activate controls with the keyboard. With ordinary links and buttons, the order in the HTML gives you the order of those stops. Use a link with a destination for navigation and an enabled button for an action. A plain `span` adds text without a keyboard stop.",
        why: "With the basic controls in this exercise, Tab moves from one interactive element to the next in document order. Shift plus Tab moves back. An anchor with a destination and an enabled button are natural stops. A plain span just displays text. Press Enter on a link or Enter or Space on a button.",
        parts: [
          [
            '<a href="#work" id="browse">View work</a>\n',
            "Link",
            "A destination makes the link reachable. Its ID helps the practice inspector name this stop.",
          ],
          [
            '<section id="work"><h2>Work</h2></section>\n',
            "Content",
            "Reading text is possible without making every paragraph a stop.",
          ],
          [
            '<button id="send">Contact</button>',
            "Action",
            "The browser supplies focus and keyboard activation for a button. Keep the default focus outline visible.",
          ],
        ],
        output: "browse → send",
        compare: [
          '<a href="#work" id="browse">View work</a>\n<section id="work"><h2>Work</h2></section>\n<span id="send">Contact</span>',
          "browse",
          "Replacing a button with a plain text span removes the second keyboard stop.",
        ],
        tryIt:
          "Run the page, then Tab through the preview. Reverse the order of the link and button. Add a text input with a label and compare the inspector’s list.",
        tip: "Test without a mouse. Look for a visible outline as you move and avoid changing the natural order with positive tabindex values.",
        trap: "A styled span may look like a button while offering no keyboard action.",
        prediction: [
          '<button id="save">Save</button>\n<span>Details</span>\n<a id="help" href="#tips">Help</a>',
          "Which control ID comes immediately after save in the Tab order?",
          "help",
        ],
        starter:
          '<span id="work">Projects</span>\n<section id="samples">My examples</section>\n<span id="mail">Ask</span>',
        change:
          "Place a link labeled Projects (id work, href #samples) before an enabled button labeled Ask (id mail). Keep the samples section. Use native elements in this order, with no custom tabindex.",
        hint: "Turn the first span into a destination link and the second into a button. Keep their IDs.",
        lab: {
          kind: "html",
          cases: [
            {
              before: "",
              want: "work → mail",
              after:
                'return all(\'a[href],input,button,[tabindex]\').filter(e=>!e.disabled && e.tabIndex>=0).map(e=>e.id).join(" → ") || "No stops"',
            },
            {
              before: "",
              want: "Projects · Ask",
              after:
                "const a=one('a#work[href=\"#samples\"]'),b=one('button#mail');if(!one(\"#samples\")||one('[tabindex]'))return 'Check the target and native order';return text(a)+\" · \"+text(b)",
            },
            {
              before: "",
              want: "work → mail",
              after:
                'const visible=e=>!e.closest(\'[inert],[hidden]\')&&!e.disabled&&e.tabIndex===0&&getComputedStyle(e).visibility!=="hidden"&&getComputedStyle(e).display!=="none";return all("a[href],button").filter(visible).map(e=>e.id).join(" → ")',
              label: "Both keyboard stops must be visible and enabled",
            },
          ],
          observe:
            'return all(\'a[href],input,button,[tabindex]\').filter(e=>!e.disabled && e.tabIndex>=0).map(e=>e.id).join(" → ") || "No stops"',
          support:
            "The inspector checks the native order and enabled controls. Use Tab in the preview to test real keyboard focus.",
        },
        needs: ["label-input", "anchor"],
      },
    ],
  },
  {
    chapter: "Style and inspect the portfolio",
    lessons: [
      {
        key: "css-rule",
        tool: "css",
        title: "Read a CSS rule",
        goal: "Apply a property to one kind of element.",
        idea: "CSS tells a browser how selected parts of a page should look. In `h1 { color: green; }`, `h1` selects a heading. Inside the braces, `color` names what you want to change and `green` gives it a value. Choosing a different selector changes which elements receive the rule.",
        why: "CSS describes appearance. Write rules inside a style element. A selector before the opening brace identifies which elements the rule affects. Each declaration has a property, colon, value and a closing semicolon.",
        parts: [
          ["<style>\n", "Style block", "The browser reads CSS here."],
          ["  h1 {\n", "Selector", "Target all main headings on this page."],
          [
            "    color: green;\n",
            "Declaration",
            "color sets text color. The colon separates the property and the value.",
          ],
          ["  }\n", "End rule", "A closing brace finishes the declarations."],
          ["</style>\n", "End block", "Return to HTML."],
          ["<h1>Portfolio</h1>", "Content", "The heading receives the rule."],
        ],
        output: "rgb(0, 128, 0)",
        compare: [
          "<style>\n  h1 {\n    color: blue;\n  }\n</style>\n<h1>Portfolio</h1>",
          "rgb(0, 0, 255)",
          "The browser reports color as amounts of red, green and blue. The text and tag do not change.",
        ],
        tryIt:
          "Change the heading to blue. Add a paragraph and see which text the rule affects.",
        tip: "Test the computed appearance, especially after adding styles.",
        trap: "Forgetting a closing style tag can make the rest of a page disappear.",
        prediction: [
          "<style>p { color: green; }</style>\n<p>Read</p>",
          "Which named color applies to Read?",
          "green",
        ],
        starter:
          "<style>\n h1 { color: blue; }\n p { color: blue; }\n</style>\n<h1>Work</h1>\n<p>Read</p>",
        change: "Make the paragraph green while leaving the main heading blue.",
        hint: "Only the rule targeting p needs to change.",
        lab: {
          kind: "html",
          cases: [
            {
              before: "",
              want: "rgb(0, 128, 0)",
              after: 'return getComputedStyle(one("p")).color',
            },
            {
              before: "",
              want: "rgb(0, 0, 255)",
              after: 'return getComputedStyle(one("h1")).color',
            },
          ],
          observe: 'return getComputedStyle(one("h1")).color',
        },
        needs: ["headline"],
      },
      {
        key: "css-class",
        tool: "css",
        title: "Reuse a class on two cards",
        goal: "Style selected items without changing all paragraphs.",
        idea: "A class is a reusable label for a group of elements. Put `class=\"card\"` on each item that should share a style. In CSS, the dot in `.card` means “find everything with this class.” A padding rule adds room between each item’s contents and its edges.",
        why: "A class groups related elements. Write the class value in HTML, then add a dot before that value in CSS. Padding is space between the content and the edge. Pixels are written px.",
        parts: [
          ["<style>\n", "Style block", "Place this before the cards."],
          [
            "  .card { padding: 8px; }\n",
            "Class rule",
            "The selector starts with a dot. The declaration adds space on all sides.",
          ],
          [
            "</style>\n",
            "End styles",
            "The remaining lines create the content.",
          ],
          [
            '<p class="card">One</p>\n',
            "Card",
            "The HTML value is card, without the dot.",
          ],
          [
            "<p>Caption</p>",
            "Other text",
            "This paragraph is outside the group.",
          ],
        ],
        output: "8px",
        compare: [
          '<style>\n  .card { padding: 16px; }\n</style>\n<p class="card">One</p>\n<p>Caption</p>',
          "16px",
          "Only the card has more space.",
        ],
        tryIt:
          "Give Caption the same class. Watch how an edit to one rule changes both paragraphs.",
        tip: "Use classes for repeated styles. Reserve IDs for single destinations.",
        trap: "The class selector has a dot in CSS only.",
        prediction: [
          '<style>.tile { padding: 12px; }</style><p class="tile">A</p>',
          "How much padding does A have? Include the unit.",
          "12px",
        ],
        starter:
          '<style>.card { padding: 16px; }</style>\n<p class="card">A</p><p>B</p><p>Caption</p>',
        change:
          "Give both project paragraphs 16px of padding using the card class. Keep the caption outside this group.",
        hint: "Apply the same class to both project elements.",
        lab: {
          kind: "html",
          cases: [
            {
              before: "",
              want: "A,B",
              after: 'return all("p.card").map(text).join(",")',
            },
            {
              before: "",
              want: "16px,16px",
              after:
                'return all(".card").map(p=>getComputedStyle(p).paddingTop).join(",")',
            },
            {
              before: "",
              want: "Caption",
              after: 'return text(one("p:not(.card)"))',
            },
          ],
          observe: 'return getComputedStyle(one(".card")).paddingTop',
        },
        needs: ["css-rule"],
      },
      {
        key: "text-contrast",
        tool: "css",
        title: "Check contrast instead of guessing",
        goal: "Choose text and background colors that keep a message easy to read.",
        idea: "Text is easier to read when its brightness differs enough from the surface behind it. A contrast ratio measures that difference. For regular text in this exercise, look for at least 4.5 to 1. Set both the text and background colors so you know which pair the inspector is measuring.",
        why: "Contrast compares the brightness of text with its background. The inspector calculates a ratio for two solid colors. A larger ratio means greater contrast. For this exercise aim for at least 4.5 to 1 for regular text. Padding adds space inside the card without changing that ratio.",
        parts: [
          [
            "<style>\n.card {\n",
            "Select",
            "The dot applies this rule to the element with class card.",
          ],
          [
            "  color: black;\n  background-color: white;\n",
            "Color pair",
            "The foreground and background must be considered together. Black on white has the largest contrast.",
          ],
          [
            "  padding: 12px;\n}\n</style>\n",
            "Breathing room",
            "Padding places twelve pixels between the text and card edge.",
          ],
          [
            '<p class="card">My work</p>',
            "Check",
            "Read the measured result alongside the preview.",
          ],
        ],
        output: "21.0 to 1",
        compare: [
          '<style>\n.card {\n  color: silver;\n  background-color: white;\n  padding: 12px;\n}\n</style>\n<p class="card">My work</p>',
          "1.8 to 1",
          "Silver on white is difficult to read. The same spacing cannot compensate for low contrast.",
        ],
        tryIt:
          "Try navy on white, then white on navy. Compare the readings. Increase padding to 16px and confirm that the ratio stays the same.",
        tip: "Check link and button states too. Use labels and shape in addition to color when conveying status.",
        trap: "Larger spacing helps layout but cannot fix two colors with almost the same brightness.",
        prediction: [
          "This card has a contrast ratio of 2.2 to 1. Our target is at least 4.5 to 1.",
          "Does it meet the target? Enter yes or no.",
          "no",
          "No",
        ],
        starter:
          '<style>.card { color: silver; background-color: white; padding: 8px; }</style>\n<p class="card">New work</p>',
        change:
          "Restyle the card with white text on navy and 16px of padding. Keep the label New work. Confirm the measured ratio reaches the target.",
        hint: "Set color and background-color separately. Padding needs the px unit.",
        lab: {
          kind: "html",
          cases: [
            {
              before: "",
              want: "New work · rgb(255, 255, 255) · rgb(0, 0, 128) · 16px",
              after:
                'const card=one(".card"),c=getComputedStyle(card);return [text(card),c.color,c.backgroundColor,c.paddingTop].join(" · ")',
            },
            {
              before: "",
              want: "16.0 to 1",
              after:
                'const c=getComputedStyle(one(".card"));const channels=s=>s.match(/\\d+/g).slice(0,3).map(Number);const luminance=s=>channels(s).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((v,x,i)=>v+x*[.2126,.7152,.0722][i],0);const a=luminance(c.color),b=luminance(c.backgroundColor);const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);return ratio.toFixed(1)+" to 1"',
            },
          ],
          observe:
            'const c=getComputedStyle(one(".card"));const channels=s=>s.match(/\\d+/g).slice(0,3).map(Number);const luminance=s=>channels(s).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((v,x,i)=>v+x*[.2126,.7152,.0722][i],0);const a=luminance(c.color),b=luminance(c.backgroundColor);const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);return ratio.toFixed(1)+" to 1"',
          support:
            "The local inspector computes the ratio for this card’s explicit, solid foreground and background colors.",
        },
        needs: ["css-class"],
      },
      {
        key: "grid",
        tool: "css",
        title: "Arrange cards in a grid",
        goal: "Place children of a container in equal columns.",
        idea: "A CSS grid arranges the children of a container into rows and columns. Set `display: grid` on the container. In the column list, each `1fr` takes one equal share of the leftover width. Two such shares give two columns. The `gap` sets the space between them.",
        why: "A div is a general-purpose container. display: grid makes its direct children grid items. Each 1fr is one share of the available space. gap leaves space between items.",
        parts: [
          ["<style>\n", "Begin styles", "The class belongs on the container."],
          [
            "  .tiles { display: grid;\n",
            "Grid",
            "The layout rule goes on the parent.",
          ],
          [
            "    grid-template-columns: 1fr 1fr;\n",
            "Tracks",
            "Two equal shares mean two columns. A single 1fr would make one column.",
          ],
          [
            "    gap: 8px; }\n",
            "Spacing",
            "Leave eight pixels between neighbors.",
          ],
          [
            "</style>\n",
            "Return to HTML",
            "Close the style block before adding content.",
          ],
          [
            '<div class="tiles"><p>One</p><p>Two</p></div>',
            "Children",
            "These paragraphs are direct children of the grid.",
          ],
        ],
        output: "1fr 1fr",
        compare: [
          '<style>\n  .tiles { display: grid;\n    grid-template-columns: 1fr;\n    gap: 8px; }\n</style>\n<div class="tiles"><p>One</p><p>Two</p></div>',
          "1fr",
          "A single column puts Two below One.",
        ],
        tryIt:
          "Switch from one to two columns. Add a third project and check how it wraps.",
        tip: "Begin with a layout that fits narrow screens.",
        trap: "A grid rule on a child cannot arrange its siblings.",
        prediction: [
          ".tiles { display: grid; grid-template-columns: 1fr 1fr 1fr; }",
          "How many equal columns are declared?",
          "3",
        ],
        starter:
          '<style>.tiles { display: grid; grid-template-columns: 1fr; gap: 8px; }</style>\n<div class="tiles"><p>A</p><p>B</p></div>',
        change:
          "Make a two-column grid with two equal shares and a 16px gap. Keep the tiles on the container.",
        hint: "One share for each column. Gap controls only the space between them.",
        lab: {
          kind: "html",
          cases: [
            {
              before: "",
              want: "grid · 16px",
              after:
                'const s=getComputedStyle(one(".tiles"));return s.display+" · "+s.gap',
            },
            {
              before: "",
              want: "1fr 1fr",
              after:
                'return document.styleSheets[1].cssRules[0].style.getPropertyValue("grid-template-columns").trim().replace(/\\s+/g," ")',
            },
          ],
          observe:
            'return document.styleSheets[1].cssRules[0].style.getPropertyValue("grid-template-columns")',
        },
        needs: ["css-class"],
      },
      {
        key: "breakpoint",
        tool: "css",
        title: "Switch layout on wide screens",
        goal: "Apply a different column count at a minimum width.",
        idea: "A breakpoint is the width where a layout rule starts to change. Begin with a layout that works in a narrow window. A rule inside `@media (min-width: 700px)` takes effect when the window reaches 700 CSS pixels and stays active above that width. Check both sides of the boundary.",
        why: "A media query is a condition for styles. A rule inside @media (min-width: 700px) starts applying at exactly 700 pixels. A later rule with the same selector overrides the earlier value when both apply.",
        parts: [
          ["<style>\n", "Styles", "Start with a default layout."],
          [
            "  .tiles { display: grid; grid-template-columns: 1fr; }\n",
            "Base",
            "One column fits small screens.",
          ],
          [
            "  @media (min-width: 700px) {\n",
            "Condition",
            "The number is the smallest viewport width for the next rule.",
          ],
          [
            "    .tiles { grid-template-columns: 1fr 1fr; }\n",
            "Wide rule",
            "The later rule replaces the column setting with two equal shares.",
          ],
          ["  }\n", "Close condition", "Close the outer block too."],
          ["</style>\n", "Finish", "HTML follows."],
          [
            '<div class="tiles"><p>A</p><p>B</p></div>',
            "Preview",
            "The example reports the breakpoint. The preview uses its own width.",
          ],
        ],
        output: "700px",
        compare: [
          '<style>\n  .tiles { display: grid; grid-template-columns: 1fr; }\n  @media (min-width: 400px) {\n    .tiles { grid-template-columns: 1fr 1fr; }\n  }\n</style>\n<div class="tiles"><p>A</p><p>B</p></div>',
          "400px",
          "A 500 pixel window now fits the rule and receives two columns.",
        ],
        tryIt:
          "Try a breakpoint of 240px and then 1200px. Check which layout fits inside the preview.",
        tip: "When debugging, inspect widths immediately below and at the threshold.",
        trap: "A minimum width includes the exact boundary.",
        prediction: [
          "@media (min-width: 600px) { .tiles { grid-template-columns: 1fr 1fr; } }",
          "The base has one column. How many columns appear at 599 pixels?",
          "1",
        ],
        starter:
          '<style>.tiles { display: grid; grid-template-columns: 1fr; }\n@media (min-width: 500px) { .tiles { grid-template-columns: 1fr; } }</style>\n<div class="tiles"><p>A</p><p>B</p></div>',
        change:
          "Set the tiles grid to one column by default and two equal columns starting at 800px.",
        hint: "Keep one 1fr in the base. Set the minimum width and the two shares in the later rule.",
        lab: {
          kind: "html",
          cases: [
            {
              before: "",
              want: "grid 1fr",
              after:
                'const r=document.styleSheets[1].cssRules[0];return r.style.display+" "+r.style.getPropertyValue("grid-template-columns")',
            },
            {
              before: "",
              want: "(min-width:800px) .tiles 1fr 1fr",
              after:
                'const m=document.styleSheets[1].cssRules[1],r=m.cssRules[0];return m.media.mediaText.replace(/\\s+/g,"")+" "+r.selectorText+" "+r.style.getPropertyValue("grid-template-columns")',
            },
          ],
          observe:
            "return document.styleSheets[1].cssRules[1].media.mediaText.match(/\\d+px/)[0]",
        },
        needs: ["grid"],
      },
    ],
  },
  {
    chapter: "Find problems in the browser",
    lessons: [
      panel({
        key: "devtools-style",
        tool: "devtools",
        title: "Inspect a hidden link",
        goal: "Find the style that hides a link and check whether a fix survives a reload.",
        idea: "Chrome DevTools lets you investigate why an element looks wrong. Select the element in the Elements panel and look in Styles for the rule affecting it. Temporarily switching a declaration off tests your theory. To keep the change after a reload, edit the stylesheet the page loads.",
        why: "In Chrome, right-click an element and choose Inspect. Elements shows the selected HTML. Styles shows rules for it. display: none hides an element. Turning off that rule in Styles is a temporary experiment. Edit the stylesheet to keep a change.",
        fields: [
          [
            "Element",
            "The link is hidden. The paragraph is visible.",
            ["Link", "Paragraph"],
          ],
          [
            "Edit",
            "Disable the rule temporarily or remove it from the saved file.",
            ["No change", "Disable in Styles", "Fix saved CSS"],
          ],
          [
            "Page",
            "Reload starts from the saved file.",
            ["Current page", "Reload"],
          ],
        ],
        demo: ["Link", "Disable in Styles", "Current page"],
        compare: [
          2,
          "Reload",
          "The temporary change disappears because the saved rule still says display: none.",
        ],
        practice: "Make a saved fix and reload. Check the Link again.",
        tip: "Test a small change in Styles, then make the same change in source control.",
        trap: "Seeing a fix in the current page does not mean it was saved.",
        predict: [
          ["Link", "No change", "Reload"],
          "Is the link visible or hidden? Enter visible or hidden.",
          "hidden",
        ],
        change:
          "Restore the Link, save the change in CSS and verify it after a reload.",
        start: ["Link", "Disable in Styles", "Current page"],
        hint: "Inspect the element after a reload of the saved file.",
        expected: ["Link · Reload · visible"],
        needs: ["css-rule", "anchor"],
        context:
          "The saved stylesheet hides the Link. The Paragraph is visible. Compare the live inspection with the saved file after reload.",
        run: ([el, edit, view]) =>
          el +
          " · " +
          view +
          " · " +
          (el === "Paragraph" ||
          edit === "Fix saved CSS" ||
          (view === "Current page" && edit === "Disable in Styles")
            ? "visible"
            : "hidden"),
      }),
      panel({
        key: "devtools-request",
        tool: "devtools",
        title: "Trace a missing page resource",
        goal: "Use the Network panel to distinguish a missing resource from a CSS problem.",
        idea: "A page can load its HTML successfully while a separate stylesheet fails. Open the Network panel before reloading so it records each file request. Find the requested path and read its status. A `200` means the server returned the resource. A `404` means the requested path was missing.",
        why: "The browser requests each page resource by its address. Open the Network tab in DevTools before reloading. Each row lists the requested path and a status. Here 200 means the resource was found. 404 means the path did not match a file.",
        fields: [
          [
            "Panel",
            "Only Network shows the request status in this exercise.",
            ["Network", "Elements"],
          ],
          [
            "Requested path",
            "The project has /theme.css and /index.html.",
            ["/themes.css", "/theme.css", "/index.html"],
          ],
          [
            "Action",
            "Reload to record a fresh request.",
            ["Reload", "No request"],
          ],
        ],
        demo: ["Network", "/themes.css", "Reload"],
        compare: [
          1,
          "/index.html",
          "There is an index.html file at this path but no themes.css. A fresh request for the available page succeeds.",
        ],
        practice:
          "Switch to Elements. Return to Network, reload the main page and check its status.",
        tip: "Check the requested path letter by letter against the saved file.",
        trap: "Opening a panel after a request can leave its log empty until you reload.",
        predict: [
          ["Network", "/theme.css", "No request"],
          "Before reloading, does this empty Network recording show a status or No entries?",
          "No entries",
        ],
        change:
          "Verify that the saved stylesheet loads successfully. Record a fresh request in Network.",
        start: ["Elements", "/themes.css", "No request"],
        hint: "Use the path of the existing stylesheet and make the browser request it.",
        expected: ["/theme.css · 200"],
        needs: ["devtools-style"],
        context:
          "The only files on this practice site are /index.html and /theme.css. Recording begins with No entries until you reload.",
        run: ([panel, path, op]) =>
          panel !== "Network"
            ? "Page structure"
            : op !== "Reload"
              ? "No entries"
              : path + " · " + (path === "/themes.css" ? "404" : "200"),
      }),
    ],
  },
  {
    chapter: "Make the page respond with JavaScript",
    lessons: [
      {
        key: "js-values",
        tool: "js",
        title: "Read your first line of JavaScript",
        goal: "Store a label and display it in the console.",
        idea: "JavaScript gives a page instructions it can run. `const` introduces a name for a value. In `const title = \"My page\"`, the name `title` refers to the text between the quotes. `console.log(title)` displays that stored value in the console. Quoting the name itself would display the word title.",
        why: "JavaScript gives a page behavior. In the lab, console.log displays a result in the output area. In Chrome, look in DevTools under Console. The semicolon ends a statement.",
        parts: [
          [
            'const title = "My page";\n',
            "Store",
            "const creates a name that cannot be reassigned. The equals sign stores the string.",
          ],
          [
            "console.log(title);",
            "Display",
            "console is an object. The dot finds its log method. Parentheses pass the current value to it.",
          ],
        ],
        output: "My page",
        compare: [
          'const title = "My work";\nconsole.log(title);',
          "My work",
          "The call reads the value you stored, including the spaces.",
        ],
        tryIt:
          'Replace the label, run it and compare logging title with logging "title".',
        tip: "Check one changing value at a time in the console.",
        trap: "Typing title inside quotation marks prints those letters instead of the stored label.",
        prediction: [
          'const name = "Sky";\nconsole.log(name);',
          "What does this display? Keep the same line breaks.",
          "Sky",
        ],
        starter: 'console.log("heading");',
        change:
          "The lab supplies heading. Display the value each run provides.",
        hint: "Read the variable instead of displaying its spelling.",
        lab: {
          kind: "js",
          cases: [
            {
              before: 'const heading = "My designs";',
              want: "My designs",
            },
            {
              before: 'const heading = "Apps";',
              want: "Apps",
            },
          ],
        },
        needs: ["devtools-request", "1-basics-assign"],
      },
      {
        key: "js-text",
        tool: "js",
        title: "Build a label from two values",
        goal: "Join strings while preserving the intended spacing.",
        idea: "JavaScript uses `+` to join strings. Build the fixed part of a label as quoted text, then add the variable that holds the changing part. In `\"Project \" + name`, the space before the closing quote separates the two words in the result.",
        why: "In JavaScript, + joins text when one side is a string. A space inside quotes is part of the result. Multiple statements run from top to bottom.",
        parts: [
          [
            'const name = "Shop";\n',
            "Name",
            "The first value is a project name.",
          ],
          [
            'const label = "Project " + name;\n',
            "Combine",
            "The prefix ends in a space. The plus joins the label and the stored name.",
          ],
          [
            "console.log(label);",
            "Read",
            "The console receives a single string.",
          ],
        ],
        output: "Project Shop",
        compare: [
          'const name = "Shop";\nconst label = "Project" + name;\nconsole.log(label);',
          "ProjectShop",
          "Removing the space closes the gap between the words.",
        ],
        tryIt:
          "Replace the name with a number. Run it and inspect the combined text.",
        tip: "Keep numbers as numbers until you need to display them.",
        trap: '"2" + 3 gives the string 23 because the left side is text.',
        prediction: [
          'const count = 4;\nconsole.log("Items " + count);',
          "What does this display? Keep the same line breaks.",
          "Items 4",
        ],
        starter: 'console.log("Project" + name);',
        change: "Display Project, a space and the supplied name on one line.",
        hint: "The separator belongs inside the quotes.",
        lab: {
          kind: "js",
          cases: [
            {
              before: 'const name = "Map";',
              want: "Project Map",
            },
            {
              before: 'const name = "Cart";',
              want: "Project Cart",
            },
          ],
        },
        needs: ["js-values"],
      },
      {
        key: "js-function",
        tool: "js",
        title: "Return a result in JavaScript",
        goal: "Read a function declaration and reuse its parameter.",
        idea: "A function packages instructions under a name so you can use them with different values. In `function label(name)`, `name` stands for the value supplied at each call. The braces hold the instructions. `return` sends the finished label back to the caller, which can display it or use it elsewhere.",
        why: "The function keyword introduces a reusable set of instructions. Put its inputs in parentheses and its body in braces. return passes a value out. The call supplies the actual input.",
        parts: [
          [
            "function label(name) {\n",
            "Declaration",
            "label is the function name. name is available inside the braces.",
          ],
          [
            '  return "View " + name;\n',
            "Return",
            "The input becomes the second part of a string.",
          ],
          ["}\n", "Close", "End the function before writing calls."],
          [
            'console.log(label("Work"));',
            "Call",
            "The inner call produces text that log displays.",
          ],
        ],
        output: "View Work",
        compare: [
          'function label(name) {\n  return "View " + name;\n}\nconsole.log(label("Projects"));',
          "View Projects",
          "The same body is reused with a new argument.",
        ],
        tryIt: "Add a second call. Then remove return, run, and restore it.",
        tip: "Use a small function for a value needed by multiple views.",
        trap: "Writing a function defines what to do. Call it to see a result.",
        prediction: [
          "function next(n) {\n  return n + 1;\n}\nconsole.log(next(3));",
          "What does this display? Keep the same line breaks.",
          "4",
        ],
        starter: 'function label(name) {\n  return "Open";\n}',
        change:
          "Finish label so it returns the word Open, a space and the supplied project name. The lab calls it and prints the result.",
        hint: "Use the parameter between the declaration’s parentheses inside the body.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "Open Shop",
              after: 'console.log(label("Shop"));',
            },
            {
              before: "",
              want: "Open Calendar",
              after: 'console.log(label("Calendar"));',
            },
          ],
        },
        needs: ["js-text"],
      },
      {
        key: "js-branch",
        tool: "js",
        title: "Handle an empty value",
        goal: "Use strict equality and a fallback in JavaScript.",
        idea: "A function can give different answers for different inputs. `if` checks a condition and `===` asks whether two values match in both type and value. A pair of quotes with nothing between them, `\"\"`, is an empty string. Returning early for that case leaves the rest of the function for valid text.",
        why: "if puts a decision inside parentheses. The braces identify the instructions to run. Three equals signs compare a value and its type. A return ends the current call, so the line after the if handles all other cases.",
        parts: [
          [
            "function greeting(name) {\n",
            "Function",
            "The caller supplies text.",
          ],
          [
            '  if (name === "") {\n',
            "Empty input",
            "Two quotes with nothing inside represent an empty string.",
          ],
          [
            '    return "Enter a name";\n',
            "Correction",
            "The call ends here for an empty value.",
          ],
          ["  }\n", "End decision", "Only the early return is conditional."],
          [
            '  return "Hi " + name;\n}\n',
            "Other input",
            "Return a greeting for any other name.",
          ],
          [
            'console.log(greeting("Sam"));',
            "Use",
            "The argument has text, so the greeting is returned.",
          ],
        ],
        output: "Hi Sam",
        compare: [
          'function greeting(name) {\n  if (name === "") {\n    return "Enter a name";\n  }\n  return "Hi " + name;\n}\nconsole.log(greeting(""));',
          "Enter a name",
          "The empty input takes the early return path.",
        ],
        tryIt:
          "Try a single space, then an empty string. Compare the two values.",
        tip: "Write tests for both outcomes of a decision.",
        trap: "One equals sign changes a value. Three compare it strictly.",
        prediction: [
          'function title(x) { if (x === "") { return "Empty"; } return x; }\nconsole.log(title(""));',
          "What does this display? Keep the same line breaks.",
          "Empty",
        ],
        starter:
          'function title(value) {\n  if (value === "empty") { return "Required"; }\n  return value;\n}',
        change:
          "Return Required when the title is an empty string. Otherwise return the supplied title unchanged.",
        hint: "An empty string contains zero letters.",
        lab: {
          kind: "js",
          cases: [
            {
              before: "",
              want: "Required",
              after: 'console.log(title(""));',
            },
            {
              before: "",
              want: "A",
              after: 'console.log(title("A"));',
            },
            {
              before: "",
              want: "empty",
              after: 'console.log(title("empty"));',
            },
          ],
        },
        needs: ["js-function"],
      },
      {
        key: "dom",
        tool: "js",
        title: "Select and update a page element",
        goal: "Use a selector to update the text on the page.",
        idea: "The browser turns HTML into a tree of objects called the DOM. JavaScript can find one of those objects using a CSS selector. `document.querySelector(\"#note\")` finds the first element whose ID is note. Setting its `textContent` changes the words on the page while the rest stays in place.",
        why: "The browser turns HTML into a document of objects, called the DOM. Inside a script element, document.querySelector finds the first matching element. Assigning to textContent replaces that element’s visible text.",
        parts: [
          [
            '<p id="note">Waiting</p>\n',
            "Target",
            "The element exists before the script runs.",
          ],
          ["<script>\n", "Start script", "The browser reads JavaScript here."],
          [
            '  const note = document.querySelector("#note");\n',
            "Select",
            "A quoted CSS selector starting with # selects a matching id.",
          ],
          [
            '  note.textContent = "Ready";\n',
            "Write",
            "Use a single equals sign to change the element’s text.",
          ],
          ["</script>", "Finish", "Return to HTML after the instructions."],
        ],
        output: "Ready",
        compare: [
          '<p id="note">Waiting</p>\n<script>\n  const note = document.querySelector("#note");\n  note.textContent = "Open";\n</script>',
          "Open",
          "The selected element is the same. The assigned text differs.",
        ],
        tryIt:
          "Change the new text and reload the preview. Try a missing id and then restore the matching one.",
        tip: "Use textContent for plain user-entered text.",
        trap: "The selector uses #, but the HTML id does not.",
        prediction: [
          '<p id="x">Old</p>\n<script>document.querySelector("#x").textContent = "New";</script>',
          "What text appears in the paragraph?",
          "New",
        ],
        starter:
          '<h1 id="title">Work</h1>\n<p id="status">Waiting</p>\n<script>\n  const mark = document.querySelector("#title");\n  mark.textContent = "Complete";\n</script>',
        change:
          "Change only the paragraph with id status to Complete. Preserve the title.",
        hint: "Select the id that belongs to the paragraph.",
        lab: {
          kind: "html",
          cases: [
            {
              before: "",
              want: "Complete",
              after: 'return text(one("p#status"))',
            },
            {
              before: "",
              want: "Work",
              after: 'return text(one("h1#title"))',
            },
          ],
          observe: 'return text(one("#note"))',
        },
        needs: ["js-values", "anchor"],
      },
      {
        key: "click",
        tool: "js",
        title: "Respond to a click",
        goal: "Run a function only when a visitor activates a button.",
        idea: "An event is something that happens on a page, such as a button click. A listener connects that event to a function. Give `addEventListener` the event name and the function itself. Leaving the parentheses off the function name lets the browser call it later, when someone clicks that button.",
        why: "An event reports something the user did. addEventListener pairs an event name with a function. The browser calls it when the event happens. The example preview activates the button once to show the effect.",
        parts: [
          [
            '<button id="show">Show</button>\n<p id="note">Waiting</p>\n',
            "Controls",
            "The button receives the click. The paragraph shows the result.",
          ],
          [
            '<script>\n  const button = document.querySelector("#show");\n',
            "Find",
            "Get the button object from the page.",
          ],
          [
            "  function reveal() {\n",
            "Handler",
            "This function takes no input. It will run later.",
          ],
          [
            '    document.querySelector("#note").textContent = "Here";\n  }\n',
            "Change",
            "Replace only the message when called.",
          ],
          [
            '  button.addEventListener("click", reveal);\n',
            "Connect",
            "The comma separates the event name and the function name. Leave off the parentheses after reveal so it waits for the click.",
          ],
          ["</script>", "End", "The page is ready for an interaction."],
        ],
        output: "Waiting → Here",
        compare: [
          '<button id="show">Show</button>\n<p id="note">Waiting</p>\n<script>\n  const button = document.querySelector("#show");\n  function reveal() {\n    document.querySelector("#note").textContent = "Hello";\n  }\n  button.addEventListener("click", reveal);\n</script>',
          "Waiting → Hello",
          "The button triggers the same function. Its new message appears after the click.",
        ],
        tryIt:
          "Edit the result text. Then call reveal() before the listener line and check the first message in the output.",
        tip: "Test before the first click, after one click and again after a second click.",
        trap: "Using reveal() when registering the listener calls the function immediately.",
        prediction: [
          '<button id="go">Go</button><p id="note">Hold</p>\n<script>\nfunction change(){document.querySelector("#note").textContent="Start";}\ndocument.querySelector("#go").addEventListener("click",change);\n</script>',
          "What does the paragraph display before anyone clicks?",
          "Hold",
        ],
        starter:
          '<button id="show">Show</button><button id="other">Other</button><p id="note">Waiting</p>\n<script>\nfunction update(){ document.querySelector("#note").textContent = "Done"; }\ndocument.querySelector("#other").addEventListener("click",update);\n</script>',
        change:
          "Connect the Show button so that only its click changes the paragraph from Waiting to Done. Leave the Other button inactive.",
        hint: "Inspect which element receives the listener.",
        lab: {
          kind: "html",
          cases: [
            {
              before: "",
              want: "Waiting",
              after: 'return text(one("#note"))',
            },
            {
              before: "",
              want: "Waiting",
              after: 'await click(one("#other"));return text(one("#note"))',
            },
            {
              before: "",
              want: "Done",
              after: 'await click(one("#show"));return text(one("#note"))',
            },
          ],
          observe:
            'const old=text(one("#note"));await click(one("button"));return old+" → "+text(one("#note"))',
        },
        needs: ["dom", "js-function", "label-input"],
      },
      {
        key: "form-feedback",
        tool: "js",
        title: "Validate a field and give feedback",
        goal: "Read a fresh value on each click, then show a helpful message.",
        idea: "A form input’s `value` is the text currently in the field. Read it inside the click handler so you get what the visitor just typed. `trim()` removes whitespace from the ends. If nothing remains, show a helpful message. Otherwise use the cleaned text in your response.",
        why: "A text field stores what a visitor entered in its value property. trim() returns a copy without outer whitespace. Read it inside the handler, since a visitor can type again.",
        parts: [
          [
            '<label for="q">Name</label><input id="q">\n<button>Check</button><p id="note"></p>\n',
            "Field",
            "A label, input, button and empty feedback paragraph are already on the page.",
          ],
          [
            "<script>\nfunction checkName(){\n",
            "Start",
            "Read the name when the button is activated.",
          ],
          [
            '  const name = document.querySelector("#q").value.trim();\n',
            "Read",
            "value supplies text. trim() removes leading and trailing spaces.",
          ],
          [
            '  const note = document.querySelector("#note");\n',
            "Feedback",
            "Keep a reference to the paragraph.",
          ],
          [
            '  if (name === "") { note.textContent = "Required"; return; }\n',
            "Reject",
            "Show why an empty field needs correction. The bare return exits the handler.",
          ],
          [
            '  note.textContent = "Hi " + name;\n}\n',
            "Accept",
            "The valid path uses the cleaned name.",
          ],
          [
            'document.querySelector("button").addEventListener("click",checkName);\n</script>',
            "Bind",
            "The button calls the function for each new attempt. Practice enters Ari with surrounding spaces.",
          ],
        ],
        output: "Hi Ari",
        compare: [
          '<label for="q">Name</label><input id="q">\n<button>Check</button><p id="note"></p>\n<script>\nfunction checkName(){\n  const name = document.querySelector("#q").value;\n  const note = document.querySelector("#note");\n  if (name === "") { note.textContent = "Required"; return; }\n  note.textContent = "Hi " + name;\n}\ndocument.querySelector("button").addEventListener("click",checkName);\n</script>',
          "Hi  Ari ",
          "Removing trim keeps both outer spaces, including the one after Ari.",
        ],
        tryIt:
          "Run the preview. Type spaces and press Check. Type a name and press Check again.",
        tip: "Read the value during the interaction to avoid reusing stale text.",
        trap: "An early return stops the valid path from overwriting an error message.",
        prediction: [
          'const value = "   ".trim();\nconsole.log(value === "");',
          "Does the expression print true or false?",
          "true",
        ],
        starter:
          '<label for="q">Name</label><input id="q">\n<button>Check</button><p id="note"></p>\n<script>\nfunction checkName(){\n  const name = document.querySelector("#q").value;\n  const note = document.querySelector("#note");\n  if (name === "") { note.textContent = "Required"; return; }\n  note.textContent = "Hi " + name;\n}\ndocument.querySelector("button").addEventListener("click",checkName);\n</script>',
        change:
          "Clean the entered name before testing it. Show Enter name for whitespace alone, or Welcome followed by one space and the trimmed name.",
        hint: "Clean the value before using it in either branch.",
        lab: {
          kind: "html",
          cases: [
            {
              before: "",
              want: "Enter name",
              after:
                'await fill(one("input"),"   ");await click(one("button"));return text(one("#note"))',
            },
            {
              before: "",
              want: "Welcome June",
              after:
                'await fill(one("input"),"  June ");await click(one("button"));return text(one("#note"))',
            },
            {
              before: "",
              want: "Welcome Pat",
              after:
                'await fill(one("input"),"Pat");await click(one("button"));return text(one("#note"))',
            },
          ],
          observe:
            'await fill(one("input")," Ari ");await click(one("button"));return one("#note").textContent',
        },
        needs: ["click", "js-branch", "trim"],
      },
    ],
  },
  {
    chapter: "Review and release a web page",
    lessons: [
      panel({
        key: "preview-site",
        tool: "vercel",
        title: "Publish a private preview",
        goal: "Build a preview from the intended branch.",
        idea: "A deployment makes a particular version of a site available at an address. A preview lets you inspect the work on a branch before it reaches visitors. Choose the branch, check that the entry page is present and open the preview address. Compare its heading to the one on the public site.",
        why: "A preview is a separate address for testing a change. Production is the site visitors use. In a Vercel practice project connected to Git, choose the feature branch and inspect its Preview before you consider a production release.",
        fields: [
          [
            "Branch",
            "main has the old heading. gallery has the redesigned portfolio.",
            ["main", "gallery"],
          ],
          [
            "Target",
            "Preview leaves the visitor release alone. The production control here changes only the local model.",
            ["Preview", "Production"],
          ],
          [
            "Entry file",
            "This static project serves index.html at its root.",
            ["index.html", "missing.html"],
          ],
        ],
        demo: ["main", "Preview", "index.html"],
        compare: [
          2,
          "missing.html",
          "Even the correct branch cannot build if the entry page is missing.",
        ],
        practice:
          "Preview gallery. Try the missing entry, then restore index.html and check the result.",
        tip: "Review the branch name and the preview address together.",
        trap: "A healthy production page does not prove the preview build works.",
        predict: [
          ["gallery", "Production", "index.html"],
          "What heading appears in the simulated production copy after publishing this branch?",
          "Gallery",
        ],
        change:
          "Build the gallery branch as a preview using the correct entry file. Keep production unchanged.",
        start: ["main", "Production", "missing.html"],
        hint: "Target Preview and use the file actually present.",
        expected: [
          "Preview · Gallery\nProduction · Original",
          "Preview · Latest\nProduction · Original",
        ],
        needs: ["github-pr", "devtools-request"],
        context:
          "The main branch shows Original and gallery shows Gallery. Builds require index.html. This local simulation does not deploy anything.",
        run: ([branch, target, entry], k) => {
          if (entry !== "index.html") return "Build error · entry missing";
          const title =
            branch === "main" ? "Original" : k ? "Latest" : "Gallery";
          return (
            "Preview · " +
            (target === "Preview" ? title : "none") +
            "\nProduction · " +
            (target === "Production" ? title : "Original")
          );
        },
      }),
      panel({
        key: "vercel-root",
        tool: "vercel",
        title: "Diagnose a failed static deployment",
        goal: "Choose the folder that contains the site entry.",
        idea: "The root directory tells a hosting service where the website starts inside a repository. A repository can contain instructions, design files and a folder holding the actual page. Locate `index.html` in the file tree. For this static site, the folder containing it is the one to build.",
        why: "A build starts in the configured project root. A static portfolio in a nested folder needs that folder as its root. Inspect the build output before rebuilding the same commit.",
        fields: [
          [
            "Repository",
            "Two example repositories use different folder names.",
            ["public-site", "team-site"],
          ],
          [
            "Root",
            "public-site contains site/index.html. team-site contains web/index.html.",
            [".", "site", "web"],
          ],
          [
            "Build target",
            "The lesson uses the preview environment.",
            ["Preview", "Inspect only"],
          ],
        ],
        demo: ["public-site", "site", "Preview"],
        compare: [
          1,
          ".",
          "A dot means the repository root. The missing index there explains the failed preview.",
        ],
        practice:
          "Choose team-site and inspect the same root. Change to web and build a preview.",
        tip: "Test the expected page after a successful build.",
        trap: "Changing the branch and the root at once makes the cause hard to isolate.",
        predict: [
          ["team-site", "site", "Inspect only"],
          "Which entry filename is missing under this root?",
          "index.html",
        ],
        change: "Fix the root for team-site and build its preview.",
        start: ["team-site", "site", "Inspect only"],
        hint: "Look at the folder before index.html in the team repository.",
        expected: ["Preview · team-site/web/index.html"],
        needs: ["preview-site"],
        context:
          "public-site contains site/index.html. team-site contains web/index.html. A wrong root reports the missing entry page.",
        run: ([repo, root, op]) =>
          (repo === "public-site" ? "site" : "web") !== root
            ? "Missing index.html"
            : op + " · " + repo + "/" + root + "/index.html",
      }),
    ],
  },
  {
    chapter: "Ship your personal portfolio",
    lessons: [
      {
        key: "build-portfolio",
        tool: "html",
        title: "Build your personal portfolio",
        goal: "Give visitors a responsive gallery and a working contact button.",
        idea: "A portfolio needs to help a visitor answer three questions. Who made this? Where can I see their work? How do I contact them? Use headings and a link for the first two, a responsive grid for the project list and a button with visible feedback for the last. Test the page with Tab and at two widths.",
        why: "A visitor should be able to identify who made the work, move to the projects and reach the contact action. This page combines the landmarks, responsive grid and click handler from your lessons.",
        parts: [
          [
            "<style>\n.tiles { display: grid; grid-template-columns: 1fr; gap: 8px; }\n",
            "Style",
            "A single-column list with space between cards fits small screens.",
          ],
          [
            "@media (min-width: 700px) { .tiles { grid-template-columns: 1fr 1fr; } }\n</style>\n",
            "Responsive rule",
            "At the stated width switch to two columns without changing the markup.",
          ],
          [
            '<main>\n  <h1>River</h1>\n  <a href="#work">My work</a>\n',
            "Navigation",
            "The title and link appear in the main region. The link refers to the work section below it.",
          ],
          [
            '  <section id="work"><h2>Work</h2>\n    <div class="tiles"><p>Calendar</p><p>Notes</p></div>\n  </section>\n',
            "Content",
            "Each paragraph in the tiles container is a project. The section has a matching heading.",
          ],
          [
            '  <button>Contact</button><p id="status">Ready</p>\n</main>\n',
            "Action",
            "A contact action has a dedicated feedback paragraph.",
          ],
          [
            '<script>\nfunction contact() {\n  document.querySelector("#status").textContent = "Write to River";\n}\ndocument.querySelector("button").addEventListener("click", contact);\n</script>',
            "Click handler",
            "The function changes only that paragraph and the last line connects the click.",
          ],
        ],
        output: "River · Calendar, Notes · Write to River",
        compare: [
          '<style>\n.tiles { display: grid; grid-template-columns: 1fr; gap: 8px; }\n@media (min-width: 700px) { .tiles { grid-template-columns: 1fr 1fr; } }\n</style>\n<main>\n  <h1>River</h1>\n  <a href="#work">My work</a>\n  <section id="work"><h2>Work</h2>\n    <div class="tiles"><p>Planner</p><p>Notes</p></div>\n  </section>\n  <button>Contact</button><p id="status">Ready</p>\n</main>\n<script>\nfunction contact() {\n  document.querySelector("#status").textContent = "Write to River";\n}\ndocument.querySelector("button").addEventListener("click", contact);\n</script>',
          "River · Planner, Notes · Write to River",
          "Editing one card preserves the layout and the contact handler.",
        ],
        tryIt:
          "Rename the portfolio owner and the message. Tab to the projects link. In the preview, click Contact to see the response.",
        tip: "Use a fictional name and contact message when practicing. Download the page and test it at two window sizes.",
        trap: "A good-looking page still needs working links, real controls and a readable small-screen layout.",
        prediction: [
          '<a href="#work">Projects</a>\n<section id="work"><h2>Gallery</h2></section>',
          "Which heading will the link take you to?",
          "Gallery",
        ],
        starter:
          '<style>\n.tiles { display: grid; grid-template-columns: 1fr; gap: 16px; }\n</style>\n<main>\n  <h1>Your name</h1>\n  <a href="#">Projects</a>\n  <section id="projects">\n    <h2>Projects</h2>\n    <div class="tiles"></div>\n  </section>\n  <button>Contact</button><p id="status">Ready</p>\n</main>\n<script>\nfunction contact() {\n}\n</script>',
        change:
          "Replace Your name with a display name. Link Projects to the projects section. In .tiles add at least two different project titles, each in a paragraph. Use one equal share by default and two equal shares starting at 800px. Contact must change the status from Ready to Available when clicked. Use a native destination link and an enabled button, in that order, so a keyboard visitor can reach both.",
        hint: "Check the href, card paragraphs and media rule. Give the button a click listener and update #status inside its function.",
        lab: {
          kind: "html",
          cases: [
            {
              before: "",
              want: "Named portfolio",
              after:
                'const h=text(one("main h1"));return h&&h!=="Your name"?"Named portfolio":"Choose a heading"',
              label: "Name the page inside main",
            },
            {
              before: "",
              want: "#projects · Projects",
              after:
                'return one("main a")?.getAttribute("href")+" · "+text(one("section#projects h2"))',
              label: "Link the projects section",
            },
            {
              before: "",
              want: "Two or more projects",
              after:
                'return new Set(all("#projects .tiles > p").map(text).filter(Boolean)).size>1?"Two or more projects":"Name two projects"',
              label: "List different projects",
            },
            {
              before: "",
              want: "grid · 1fr · 1fr 1fr",
              after:
                'const rules=Array.from(document.styleSheets).flatMap(s=>[...s.cssRules]);const r=rules.find(r=>r.selectorText===".tiles"),m=rules.find(r=>r.media?.mediaText.replace(/\\s/g,"")==="(min-width:800px)");return [r.style.display,r.style.getPropertyValue("grid-template-columns"),[...m.cssRules].find(r=>r.selectorText===".tiles").style.getPropertyValue("grid-template-columns")].join(" · ")',
              label: "Switch from one to two columns at 800px",
            },
            {
              before: "",
              want: "Contact · Ready",
              after: 'return text(one("button"))+" · "+text(one("#status"))',
              label: "Show a Contact control and initial status",
            },
            {
              want: "Projects → Contact",
              before: "",
              after:
                'const visible=e=>!e.closest(\'[inert],[hidden]\')&&!e.disabled&&e.tabIndex===0&&getComputedStyle(e).visibility!=="hidden"&&getComputedStyle(e).display!=="none";return all("main a[href],main button").filter(visible).map(text).join(" → ")',
              label: "Check native keyboard stops",
            },
            {
              before: "",
              want: "Available",
              after: 'await click(one("button"));return text(one("#status"))',
              label: "Activate the button",
            },
          ],
          observe:
            'await click(one("button"));return text(one("h1"))+" · "+all(".tiles p").map(text).join(", ")+" · "+text(one("#status"))',
        },
        needs: [
          "anchor",
          "landmarks",
          "breakpoint",
          "click",
          "form-feedback",
          "vercel-root",
          "keyboard-path",
          "text-contrast",
        ],
        project: true,
      },
    ],
  },
];

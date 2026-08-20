const content = document.getElementById("content");
const eyebrow = document.getElementById("eyebrow");
const title = document.getElementById("title");
const description = document.getElementById("description");
const buttonArea = document.getElementById("buttonArea");
const aside = document.getElementById("aside");
const progress = document.getElementById("progress");
const footer = document.getElementById("footer");

let stage = 0;
let finalTimer = null;
let animationToken = 0;


/* =========================================
   BASIC HELPERS
========================================= */

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function updateProgress(text) {
    progress.textContent = text;
}

function transition(callback) {
    animationToken++;

    content.classList.add("transitioning");

    setTimeout(() => {
        callback();
        content.classList.remove("transitioning");
    }, 300);
}


/* =========================================
   TYPING ENGINE
========================================= */

async function typeHTML(element, html, speed = 18, token = animationToken) {
    element.innerHTML = "";
    element.classList.add("typing-cursor");

    const container = document.createElement("div");
    container.innerHTML = html;

    async function typeNode(sourceNode, targetNode) {
        if (token !== animationToken) return false;

        if (sourceNode.nodeType === Node.TEXT_NODE) {
            const text = sourceNode.textContent;

            for (const char of text) {
                if (token !== animationToken) return false;

                targetNode.append(document.createTextNode(char));
                await sleep(speed);
            }

            return true;
        }

        if (sourceNode.nodeType === Node.ELEMENT_NODE) {
            if (sourceNode.tagName === "BR") {
                targetNode.appendChild(document.createElement("br"));
                return true;
            }

            const clone = document.createElement(
                sourceNode.tagName.toLowerCase()
            );

            [...sourceNode.attributes].forEach(attribute => {
                clone.setAttribute(
                    attribute.name,
                    attribute.value
                );
            });

            targetNode.appendChild(clone);

            for (const child of sourceNode.childNodes) {
                const completed =
                    await typeNode(child, clone);

                if (!completed) return false;
            }

            return true;
        }

        return true;
    }

    for (const node of container.childNodes) {
        const completed = await typeNode(node, element);

        if (!completed) {
            element.classList.remove("typing-cursor");
            return;
        }
    }

    element.classList.remove("typing-cursor");
}


/* =========================================
   BUTTON HELPERS
========================================= */

function createButton(text, callback, classes = "") {
    buttonArea.innerHTML = "";

    const button = document.createElement("button");

    button.className =
        `main-button reveal-button ${classes}`.trim();

    button.textContent = text;

    button.addEventListener("click", callback);

    buttonArea.appendChild(button);

    return button;
}

async function revealButtons(delay = 180) {
    await sleep(delay);

    const buttons =
        buttonArea.querySelectorAll("button");

    buttons.forEach(button => {
        requestAnimationFrame(() => {
            button.classList.add("visible");
        });
    });
}


/* =========================================
   UNIVERSAL SCREEN PLAYER
========================================= */

async function playScreen({
    eyebrowText = "",
    titleText = "",
    descriptionText = "",
    asideText = "",
    createButtons = null
}) {
    animationToken++;

    const token = animationToken;

    eyebrow.innerHTML = "";
    title.innerHTML = "";
    description.innerHTML = "";
    aside.innerHTML = "";
    buttonArea.innerHTML = "";

    /*
     * Eyebrow
     */
    if (eyebrowText) {
        await typeHTML(
            eyebrow,
            eyebrowText,
            30,
            token
        );

        if (token !== animationToken) return;

        await sleep(100);
    }

    /*
     * Main headline
     */
    if (titleText) {
        await typeHTML(
            title,
            titleText,
            38,
            token
        );

        if (token !== animationToken) return;

        await sleep(380);
    }

    /*
     * Description
     */
    if (descriptionText) {
        await typeHTML(
            description,
            descriptionText,
            22,
            token
        );

        if (token !== animationToken) return;

        await sleep(220);
    }

    /*
     * Small secondary text
     */
    if (asideText) {
        await typeHTML(
            aside,
            asideText,
            26,
            token
        );

        if (token !== animationToken) return;

        await sleep(250);
    }

    /*
     * Reveal interaction only AFTER
     * the interface has finished talking.
     */
    if (createButtons) {
        if (token !== animationToken) return;

        createButtons();

        await revealButtons(350);
    }
}


/* =========================================
   INITIAL SCREEN
========================================= */

const initialButton =
    document.getElementById("mainButton");

initialButton.addEventListener(
    "click",
    stageOne
);


/* =========================================
   CLICK 1
========================================= */

function stageOne() {
    stage = 1;

    transition(() => {
        updateProgress("01/08");

        playScreen({
            eyebrowText: "Well.",

            titleText:
                "THAT WAS A VERY<br>CLEAR INSTRUCTION.",

            descriptionText:
                "And yet here we are.",

            asideText:
                "Let's try that again.",

            createButtons: () => {
                createButton(
                    "DON'T PRESS AGAIN",
                    stageTwo
                );
            }
        });
    });
}


/* =========================================
   CLICK 2
========================================= */

function stageTwo() {
    stage = 2;

    transition(() => {
        updateProgress("02/08");

        playScreen({
            eyebrowText:
                "Interesting.",

            titleText:
                "SO WE'RE IGNORING<br>INSTRUCTIONS NOW.",

            descriptionText:
                "I was under the impression that <strong>DON'T</strong> was fairly universal.",

            asideText:
                "",

            createButtons: () => {
                createButton(
                    "stop",
                    stageThree,
                    "small"
                );
            }
        });
    });
}


/* =========================================
   CLICK 3
   ESCAPING BUTTON
========================================= */

function stageThree() {
    stage = 3;

    transition(() => {
        updateProgress("03/08");

        playScreen({
            eyebrowText:
                "Fine.",

            titleText:
                "CATCH IT THEN.",

            descriptionText:
                "If you're this determined, you can at least work for it.",

            asideText:
                "",

            createButtons: () => {
                const button = createButton(
                    "I'M WARNING YOU",
                    stageFour,
                    "warning"
                );

                enableEscapeButton(button);
            }
        });
    });
}


/* =========================================
   ESCAPING BUTTON LOGIC
========================================= */

function enableEscapeButton(button) {
    let escapes = 0;

    const maxEscapes = 4;

    button.addEventListener(
        "mouseenter",
        moveButton
    );

    /*
     * Mobile / touch support.
     */
    button.addEventListener(
        "touchstart",
        moveButton,
        { passive: true }
    );

    function moveButton() {
        if (escapes >= maxEscapes) {
            return;
        }

        escapes++;

        button.classList.add("escape-mode");

        const margin = 80;

        const buttonWidth =
            button.offsetWidth;

        const buttonHeight =
            button.offsetHeight;

        const maxX =
            Math.max(
                margin,
                window.innerWidth -
                buttonWidth -
                margin
            );

        const maxY =
            Math.max(
                margin,
                window.innerHeight -
                buttonHeight -
                margin
            );

        const x =
            margin +
            Math.random() *
            Math.max(0, maxX - margin);

        const y =
            margin +
            Math.random() *
            Math.max(0, maxY - margin);

        button.style.left =
            `${x}px`;

        button.style.top =
            `${y}px`;

        if (escapes === maxEscapes) {
            button.textContent =
                "FINE. PRESS IT.";
        }
    }
}


/* =========================================
   CLICK 4
   BUTTON DISAPPEARS
========================================= */

function stageFour() {
    stage = 4;

    const escapingButton =
        document.querySelector(
            ".escape-mode"
        );

    if (escapingButton) {
        escapingButton.remove();
    }

    transition(() => {
        updateProgress("04/08");

        playScreen({
            eyebrowText:
                "",

            titleText:
                "FINE.",

            descriptionText:
                "I removed the button.",

            asideText:
                ""
        }).then(async () => {
            const token =
                animationToken;

            await sleep(700);

            if (token !== animationToken) {
                return;
            }

            await typeHTML(
                description,
                "I removed the button.<br><br><strong>Don't look in the bottom-right corner.</strong>",
                17,
                token
            );

            if (token !== animationToken) {
                return;
            }

            await sleep(250);

            createSecretButton();
        });
    });
}


/* =========================================
   SECRET CORNER BUTTON
========================================= */

function createSecretButton() {
    const oldSecret =
        document.querySelector(
            ".secret-button"
        );

    if (oldSecret) {
        oldSecret.remove();
    }

    const secretButton =
        document.createElement("button");

    secretButton.className =
        "secret-button";

    secretButton.setAttribute(
        "aria-label",
        "Definitely not a button"
    );

    secretButton.addEventListener(
        "click",
        stageFive
    );

    document.body.appendChild(
        secretButton
    );
}


/* =========================================
   CLICK 5
========================================= */

function stageFive() {
    stage = 5;

    const secret =
        document.querySelector(
            ".secret-button"
        );

    if (secret) {
        secret.remove();
    }

    transition(() => {
        updateProgress("05/08");

        playScreen({
            eyebrowText:
                "Predictable.",

            titleText:
                "YOU REALLY CAN'T<br>LEAVE THINGS ALONE.",

            descriptionText:
                "Can you?",

            asideText:
                "I respect that.",

            createButtons: () => {
                createButton(
                    "CONTINUE",
                    stageSix
                );
            }
        });
    });
}


/* =========================================
   CLICK 6
   FAKE CHOICE
========================================= */

function stageSix() {
    stage = 6;

    transition(() => {
        updateProgress("06/08");

        playScreen({
            eyebrowText:
                "Experiment #2",

            titleText:
                "LET'S TRY<br>SOMETHING DIFFERENT.",

            descriptionText:
                "Choose carefully.",

            asideText:
                "",

            createButtons: () => {
                buttonArea.innerHTML = `
                    <div class="choice-container">
                        <button
                            class="choice-button reveal-button"
                            data-choice="one"
                        >
                            DO NOT PRESS
                        </button>

                        <button
                            class="choice-button reveal-button"
                            data-choice="two"
                        >
                            ALSO DO NOT PRESS
                        </button>
                    </div>
                `;

                document
                    .querySelectorAll(
                        ".choice-button"
                    )
                    .forEach(button => {
                        button.addEventListener(
                            "click",
                            stageSixResult
                        );
                    });
            }
        });
    });
}


/* =========================================
   CLICK 7
   CHOICE CHANGED NOTHING
========================================= */

function stageSixResult() {
    transition(() => {
        /*
         * Deliberately remains 06/08.
         */
        updateProgress("06/08");

        playScreen({
            eyebrowText:
                "Fascinating choice.",

            titleText:
                "IT CHANGED<br>ABSOLUTELY NOTHING.",

            descriptionText:
                "But for a second, it felt important.",

            asideText:
                "That's usually how choices work.",

            createButtons: () => {
                createButton(
                    "ONE LAST BUTTON",
                    stageSeven
                );
            }
        });
    });
}


/* =========================================
   FINAL TEST
========================================= */

function stageSeven() {
    stage = 7;

    transition(() => {
        updateProgress("07/08");

        playScreen({
            eyebrowText:
                "Final test.",

            titleText:
                "SURELY YOU CAN<br>RESIST ONE.",

            descriptionText:
                "You've ignored every instruction so far.",

            asideText:
                "Just don't press it.",

            createButtons: () => {
                const button =
                    createButton(
                        "DON'T.",
                        finishExperience,
                        "warning"
                    );

                /*
                 * Start timer only after
                 * the button has appeared.
                 */
                setTimeout(() => {
                    startResistanceTimer(
                        button
                    );
                }, 400);
            }
        });
    });
}


/* =========================================
   USER RESISTS BUTTON
========================================= */

function startResistanceTimer(button) {
    clearTimeout(finalTimer);

    finalTimer = setTimeout(
        async () => {
            const token =
                animationToken;

            await typeHTML(
                aside,
                "Wow.",
                55,
                token
            );

            await sleep(900);

            if (token !== animationToken) {
                return;
            }

            await typeHTML(
                aside,
                "You actually listened.",
                35,
                token
            );

            await sleep(1200);

            if (token !== animationToken) {
                return;
            }

            button.textContent =
                "OKAY, NOW YOU CAN PRESS IT";

        },
        5000
    );
}


/* =========================================
   CLICK 8
   FINAL SCORE
========================================= */

function finishExperience() {
    clearTimeout(finalTimer);

    stage = 8;

    transition(() => {
        updateProgress("08/08");

        playScreen({
            eyebrowText:
                "Final score",

            titleText:
                "CURIOSITY WINS.",

            descriptionText:
                "Curiosity is usually where interesting things start.",

            asideText:
                ""
        }).then(async () => {
            const token =
                animationToken;

            if (token !== animationToken) {
                return;
            }

            await sleep(250);

            buttonArea.innerHTML = `
                <div class="score reveal-score">

                    <div class="score-item">
                        <span class="score-number">
                            8
                        </span>

                        <span class="score-label">
                            Curiosity
                        </span>
                    </div>

                    <div class="score-item">
                        <span class="score-number">
                            0
                        </span>

                        <span class="score-label">
                            Instructions
                        </span>
                    </div>

                </div>
            `;

            footer.textContent =
                "made by Mihail Hubenov for proof.";

            setTimeout(
                secretEnding,
                2200
            );
        });
    });
}


/* =========================================
   SECRET ENDING
========================================= */

async function secretEnding() {
    const token =
        animationToken;

    await typeHTML(
        aside,
        "There's nothing else here.",
        25,
        token
    );

    if (token !== animationToken) {
        return;
    }

    await sleep(600);

    const secret =
        document.createElement("button");

    secret.className =
        "choice-button reveal-button";

    secret.textContent =
        "DON'T PRESS THIS.";

    aside.appendChild(
        document.createElement("br")
    );

    aside.appendChild(
        document.createElement("br")
    );

    aside.appendChild(secret);

    requestAnimationFrame(() => {
        secret.classList.add("visible");
    });

    secret.addEventListener(
        "click",
        async () => {
            secret.remove();

            animationToken++;

            const endingToken =
                animationToken;

            await typeHTML(
                aside,
                "<strong>I knew you would.</strong>",
                45,
                endingToken
            );

            updateProgress("fine.");

            document.body.classList.add(
                "shake"
            );

            setTimeout(() => {
                document.body.classList.remove(
                    "shake"
                );
            }, 350);
        }
    );
}
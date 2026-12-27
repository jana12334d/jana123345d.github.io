# Jana Mufti

I build interactive software in Jeddah. My projects range from data pipelines in Python to a hotel in Godot where enemies can follow the sound of your footsteps.

[Open رَوشَن · Interactive studio](https://jana12334d.github.io/jana123345d.github.io/studio/) &nbsp; / &nbsp; [Play the maze](https://jana12334d.github.io/jana123345d.github.io/) &nbsp; / &nbsp; [GitHub](https://github.com/jana12334d)

## Roshan · Siraj’s workshop

[Three.js character](studio/lantern.js) · [Tour logic](studio/tour.js) · [Original window study](studio/window.html)

Drag Siraj to turn his brass helmet. Tap him to open the index. Swipe, scroll or use the arrow keys to move between the workshop, two game previews, the pantry and data tools. The interface starts in Arabic and supports English through the language button or [this link](https://jana12334d.github.io/jana123345d.github.io/studio/?lang=en).

The character, orbital dial, brasswork and reflections are procedural. The workshop and kitchen use generated backdrop artwork. Game previews use the existing project footage. Light mode uses a still render of Siraj, and reduced motion disables idle movement. Films load on request and start muted.

Serve the repository with `python3 -m http.server 8000`. To rebuild the local WebGL module, run `cd studio && npm ci && sh build.sh`. See [third-party licenses](studio/THIRD-PARTY.txt).

| Check | Expected result |
| --- | --- |
| Set stock to 4, then 8 | The list asks for 2 eggs, then 0. |
| Move on-time completions from 94 to 95 | The example reaches its fictional target. |
| Disable the Three.js request | The illustrated screen and both calculators still work. |

The examples are standalone demonstrations. They do not connect to the household app or to company data.

## Featured games

[![A deep-sea encounter in Who Is Breathing?](projects/who-is-breathing/media/pursuit.jpg)](https://jana12334d.github.io/jana123345d.github.io/projects/who-is-breathing/)

### [Who Is Breathing? · مَن يتنفّس؟](projects/who-is-breathing/)

**Three.js · WebGL 2 · Arabic** &nbsp; / &nbsp; In development

On the floor of the Red Sea, a missing diver’s helmet is still breathing. Each sonar pulse reveals clues and draws a predator to the source. The prototype spans six dives across three perspectives, with four possible endings.

[Watch gameplay](https://jana12334d.github.io/jana123345d.github.io/projects/who-is-breathing/) &nbsp; / &nbsp; [تفاصيل اللعبة بالعربي](https://jana12334d.github.io/jana123345d.github.io/projects/who-is-breathing/?lang=ar)

[![Before the Third Bell — the projection room in the hotel](projects/before-the-third-bell/media/listener.jpg)](https://jana12334d.github.io/jana123345d.github.io/projects/before-the-third-bell/)

### [Before the Third Bell · قبل الرنّة الثالثة](projects/before-the-third-bell/)

**Godot 4.8 · GDScript · 3D · Arabic** &nbsp; / &nbsp; In development

A survival horror game set in Jeddah in 1998. Lock a door as one character, then play as the person you locked inside. The prototype carries your choices between three perspectives across twelve chapters.

[View the game and six-second preview](https://jana12334d.github.io/jana123345d.github.io/projects/before-the-third-bell/) &nbsp; / &nbsp; [تفاصيل اللعبة بالعربي](https://jana12334d.github.io/jana123345d.github.io/projects/before-the-third-bell/?lang=ar)

## Other work

| Project | What I explored |
| --- | --- |
| [Heart ML Pipeline](https://github.com/jana12334d/heart-pipeline) | Preparing data in Spark and comparing a linear SVM with a random forest in a Streamlit dashboard. |
| [JanaOS](https://github.com/jana12334d/JanaOS) | A modular web portfolio that loads its content from JSON, with a boot sequence and project filters. |
| [Machine Learning Labs](https://github.com/jana12334d/Machine--Learning--labs) | Sentiment analysis, data preparation and linear regression in Python. |

## About this repository

The landing page offers a direct studio link and an optional maze. You can explore both games directly through the links above. To run the site locally, start a static server in the repository root with `python3 -m http.server 8000`, then open [localhost](http://localhost:8000/).

---
title: My brain fried.
date: 2026-03-01
tags: ["dev","learning"]
preview: I spent my whole fucking day just for this fucking thing, it's the auto naming function for cards or auto preview. 
---
## My brain fried - 3/1/26

I spent my whole fucking day just for this fucking thing, it's the auto naming function for cards or auto preview. Just because I didn't wanna rename stuff again in json. 

### What I learned?

THIS EXACT FUNCTION from `nikki.js` `loadEntryFromMarkdown()`. Like broo I spent my whole day scracthing my head on how tf did these thing works. So apprently I had to fetch raw stuff from .md file and parse it then to this very confusing foreach thing. These lines: `const [key, value] = line.split(":");` and `data[key.trim()] = value.trim();` but I already understand it I guess? I wrote a comment explaining it for my future self. Like you know if data is declared object so `data[key] = value` means `{key : value}` Andd I learned about `Promise.all()` I think? it's basically wait all the arrays to completly load before letting it all out at once. Must do that since of not the array [promise, promise, promise] will feed straight into displayNikkis and absolutely destroying it in process. Also yeah .json file now have just id and slug, most of object keys/value now came from .md

### Todo tmr(possibly) and in future
- tagging system and sort oldest/latest(possibly tmr)
- images for nikkis
- card pages
- next and previous and more buttons for nikki page
- update page and log
- display nikkicards and update logs in homepage
# Notes: my components vs shadcn

I built three components myself: Disclosure, Tabs, and Modal (in this folder).
After that I installed shadcn and added its dialog and tabs. Those ended up in `src/components/ui/`.
I opened the generated files and tried to see what they were doing that mine weren’t. Looks like this version of shadcn uses Base UI inside.

## How my tabs work

In my tabs, Left/Right (and Home/End) both move you to another tab and show that panel.
I think that’s called automatic activation? Anyway, it felt easier for keyboard use.

In shadcn’s tabs, from what I can tell, arrows mostly just move focus. The panel doesn’t always change unless you activate it somehow. There’s a prop for that (`activateOnFocus`) but I didn’t dig into every option.

## Keyboard check (no mouse)

I tried `/playground` with only the keyboard:

- Disclosure: I can Tab to it, Enter/Space opens and closes it. I used a real `<button>`, so I didn’t have to code Enter/Space myself.
- Tabs: Tab only lands on the selected tab. Arrows move between tabs. If I’m on the last one and press Right, it goes back to the first.
- Modal: focus goes inside when it opens. Tab doesn’t leave the modal. Escape closes it and focus goes back to the Open button.
- I made sure focus still has a visible ring (I used `focus-visible`, not `outline: none` alone).

Small bug I hit: on first load the modal was closed, but focus still jumped to the trigger. I fixed it so focus only goes back after I actually close the modal.

## What shadcn handled that I missed

1. **Focus in the modal**  
   I wrote my own code for Tab looping inside the modal and saving which button opened it.  
   When I read shadcn’s dialog, it doesn’t really do that by hand — it passes things into some focus manager helper (Floating UI). I don’t fully get every option, but it looks like they get open focus, close focus, and “don’t let focus escape” mostly for free. My version works for the basic case, but theirs seems safer.

2. **Describing the dialog**  
   I only connected the title with `aria-labelledby`.  
   Their dialog also has a Description part. That sets `aria-describedby` for you. I didn’t add that, so screen readers might only hear the title on mine.

3. **More than one modal**  
   I only built for one modal at a time.  
   Their code seems to track nested dialogs. I didn’t handle opening a modal from inside another modal — that would probably break mine.

4. **Tabs extras**  
   Their tabs support more setups (like vertical tabs, or choosing how activation works).  
   Mine only do horizontal tabs, and they always change the panel when you arrow around.

5. **Scrolling the page behind the modal**  
   I tried to “turn off” the page with `inert` / `aria-hidden` on header/main/footer.  
   I forgot about locking scroll on the body. In my version you can still sometimes scroll the page behind the overlay. I didn’t see an easy one-liner for that in my code; shadcn’s setup seems to cover outside behavior better.

## Stuff I did differently on purpose

- My components take simple props (like an array of tabs). shadcn wants you to nest smaller components.
- I kept automatic tab activation because it was nicer to demo with a keyboard.
- Focus rings use our teal color so they match Uvid a bit.

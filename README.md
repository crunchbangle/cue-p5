# cue-p5

A tutorial game of pool/snooker using p5.js

## target audience

my kid. and myself. and anybody else who wants to join in.

## why p5.js?

idk. I was once looking for an online playground to demo to kids, and happened across p5. It also has a bunch of useful functions. Then my kid wanted to learn some coding and reminded me about p5.js. 

## setting up

I'm assuming absolutely zero knowledge, okay?

We'll start here later: https://p5js.org/tutorials/setting-up-your-environment/

but I'm going to take you through every single step!

For now though, we're going to make a github account and login to the p5 playground with that. That way, no setup is required, and you can see the results of your code immediately!

### you will need

1. a computer, phone, tablet, etc with internet access and a modern web browser
2. an email account

### what to do:

1. Visit github.com
2. Click on the "Sign up" button
3. You can sign up with a google or apple account, but I recommend keeping your accounts separate, in case you lose access to one of them. choose a username that's random/private. Do not use your real name on the internet! (you could use something like https://random-username-generator.com/ to help generate a username or choose something meaningful to you\*)
4. You'll receive a code in your email to confirm 
5. Once yor github account is set up, visit https://editor.p5js.org/
6. Click on Login
7. Click on Login with Github
8. Agree to give p5 the relevant access to your github details.

\* My username on github is crunchbangle. Crunch bang is what comes at the start of most linux/unix shell scripts: "#!" - the hash or pound sign is also known as crunch, and in USA they often call the exclamation mark a bang. Crunchbang is also the name of a linux distro that I once used for a couple years. And I like the Bangles. So that's where my username comes from. My github profile is at https://github.com/crunchbangle/

### why login with github?

Because, later, once we're in the swing of things code-wise, we'll set up a proper dev environment and github repo for the project, and setting up your github account will be one less thing to worry about. Don't worry about what all that means for now. Like I said, it's for later.

## Writing and saving your first code

When you first open the editor it'll have this code in it:

```js
function setup() {
  createCanvas(400, 400);
}

function draw() {
  background(220);
}
```

This will be in an editor panel. If you're on a large screen, this will be on the left. You should also see at the top of the editor that the filename is `sketch.js`, and you'll have a randomised project name, like "Radial wandflower", "Carnelian celery" or "Mini nebula".

There will be a play button. On a large display, this will be at the top-left, but on a phone screen it's bottom-right. If you click this, the code will run. This runs in a preview panel.  The preview panel is already visible on the right on a large display. If you're on a small display, you should see the preview appear after you hit play.

Go ahead and hit play. A grey box will appear. This is the canvas, which has been given a grey background.

On a small screen, you can hit the stop button to return to the editor view.

Okay, we're going to have a play so we can figure out what the code means.

Firstly, let's read through the code. It's javascript, by the way. You're learning some javascript.

```js
function setup(){
//    ...
}
```

The `function` keyword tells javascript that you are defining a function. A function is a block of code that can be call from elsewhere. In this case, the `setup()` function is called by `p5.js` when the code first loads up. Everything between the curly braces it the code that belongs to the function. In this case, we're calling one of p5's functions `createCanvas`. In the menu, you can go "Help"->"Reference" which should take you here (in a new tab) https://p5js.org/reference/ - where you can read about the functions in p5. Searching for createCanvas, you'll find this page https://p5js.org/reference/p5/createCanvas/ which tells you more about the function.

A canvas is an HTML5 element for drawing stuff in webpages. This is part of the underlying technology that p5 harnesses for us.

The createCanvas reference help page tells us that the numbers used with the createCanvas function represent the width and height of the canvas. We can make it twice as wide by changing the line to:

```js
  createCanvas(800, 400);
```

Hit play and see what happens. On a small screen it might not be obvious unless you're in landscape mode or you swipe sideways on the grey area and observe the scrollbar.

The numbers on that line are know as arguments to the function, and they always need to be in parentheses () after the name of the function you're calling.

Q: how would you make the canvas half as tall? Try it.

Reading about the draw function at https://p5js.org/reference/p5/draw/, you'll find that this function is also called by p5, but is called repeatedly to update the canvas. This means we can make animations by adding code here.

The function being called inside our draw function is the background function, which sets the background colour of the canvas. Since the template has this inside the draw function, let's have a little fun animating the background.

First off, let's change the colour. https://p5js.org/reference/p5/background/ tell us that a single number argument gives a grey colour, so let's fix that by giving three arguments to get an interesting colour. The numbers are the amount of red, green and blue we want in the colour, and they can range from 0 to 255. So lets make a nice heather kinda colour by changing that line to:

```js
  background(180, 150, 200);
```

But draw is called repeatedly, so why are we repeatedly setting the background to the same colour?? Let's do something a bit different...

Change the line to:

```js
  background(180, 150, 180 + random(40));
```

Now we're calling the random function with the argument 40 to give us a random number from 0 to 39, and adding the result of that to 180... and this is the amount of blue in our colour. Now you can see the background changing colour a bit. 

If you find it more readable, you can define your colours as variables. Variables are just named slots that we store data in. You can define a variable using the `var` keyword.

Inside you're draw function, add the line:

```js
  var red = 180;
```

In the p5 editor, you'll now see that "red" is highlighted and has an actual colour next to it. That's because red is actually a function in p5. https://p5js.org/reference/p5/red/ Since the name is already used, let's change our variable name to `myRed`.

You've now defined that a variable called myRed has a value of 180 assigned to it.

You can now replace the red in `background`'s arguments with this variable name.

```js
  background(myRed, 150, 180 + random(40));
```

Press play to check the code still works.

Now replace the other arguments with variables in a similar way.

By now your code might look something like this:

```js

function setup() {
  createCanvas(800, 200);
}

function draw() {
  var myRed = 180;
  var myGreen = 150;
  var myBlue = 180 + random(40);
  background(myRed, myGreen, myBlue);
}


```

Maybe you don't have all the semicolons at the end of the lines. In fact, in most cases javascript doesn't really care if they are there or not, and the following code also works

```js
function setup() {
  createCanvas(800, 200)
}

function draw() {
  var myRed = 180
  var myGreen = 150
  var myBlue = 180 + random(40)
  background(myRed, myGreen, myBlue)
}

```

It's largely a stylistic choice, though in a professional environment you'd probably be required to have the semicolons present.

Okay, to finish off this session, we're going to hit File->Save. And that's your work saved on your p5js account.

Next time we're going to learn a couple more functions and start coding up our pool and snooker tables!








# References

https://www.dimensions.com/element/billiards-pool-table-pockets

> - Corner Pocket Mouth Size: 4 1/2”-4 5/8” | 11.4-11.7 cm
> - Side Pocket Mouth Size: 5”-5 1/4” | 12.7-13.3 cm
> - Cushions: 2” | 5.1 cm
> - Billiard Balls (Diameter): 2 1/4” | 5.7 cm
> - Rail Depth: 5” | 12.7 cm


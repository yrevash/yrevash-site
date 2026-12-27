---
title: How To Build Your First AI Agent With LangChain in About 25 Lines of Python
description: Build an AI agent in about twenty-five lines of Python, and print out what happens at every step.
topic: AI agents
date: 2026-10-11
updated: 2026-12-21
medium: eeac1074f005
coverAlt: LangChain Clearly Explained, build an AI agent and see what it really does
metaTitle: LangChain Clearly Explained: Build an AI Agent in Python
metaDescription: Build an AI agent with LangChain 1.4 in about twenty-five lines of Python and see every step: tool calls, the agent loop, memory and structured output.
intro: An AI agent is a model, some tools and a loop. Here you build one in about twenty-five lines of Python and watch every step it takes.
madeWith: LangChain 1.4, Python.
nextText: New to all of this? Start one step earlier, with how a computer learns anything in the first place.
short: LangChain is a framework that lets a language model use tools. The model asks for a tool, your program runs it, and the result goes back, again and again, until the model can answer. That loop is what makes it an agent.
---

## A model can only write text

I asked a chatbot which companies in Mumbai had posted machine learning jobs this week. This is what I got back:

```text
I don’t have live web access to see job postings from this week, so I can’t
reliably name the companies without risking outdated or fabricated information.
```

Fair enough. But it made me stop, because I use assistants that search the web all the time. If the model can't go online, what are those doing?

The answer turned out to be simpler than I expected. A language model does one thing: you give it text and it gives you text back. It can't open a website, it can't read a file on your laptop, and it doesn't remember what you told it five minutes ago. Every assistant that seems to do those things is a model with an ordinary program wrapped around it, and it's the program that does the searching and the remembering.

![Your question goes into the model and its answer comes out. Lines from the model to the web, your files and yesterday's chat are all crossed out.](fig01.png)
*A model on its own: text goes in, text comes out, and everything else is out of reach.*

LangChain is a framework for writing that program. It comes in Python and JavaScript; I'm using Python, on version 1.4.

## One model call

Start with the smallest possible thing. Install LangChain and the package for whichever model you use (I'm on OpenAI's), and set your key:

```text
pip install langchain langchain-openai
export OPENAI_API_KEY="your key"
```

```python
from langchain.chat_models import init_chat_model

model = init_chat_model("openai:gpt-5.5")

response = model.invoke("In one sentence, what does a machine learning engineer do?")
print(response.content)
```

```text
A machine learning engineer designs, builds, and deploys systems that use data
and algorithms to make predictions, automate decisions, or improve over time.
```

So far this is a chatbot without the chat window. `init_chat_model` picks the **model**, and `invoke` sends it one **message** and waits for one back. What you send is called a human message and what comes back is an AI message. If you print `type(response)` it really does say `AIMessage`.

The reply also tells you what it cost:

```python
print(response.usage_metadata)
```

```text
{'input_tokens': 18, 'output_tokens': 32, 'total_tokens': 50, ...}
```

Models don't count words, they count **tokens**, which are small chunks of text: roughly a short word, or a piece of a long one. My question was 18 of them and the answer was 32. You pay per token, so it's worth knowing where this number lives. It gets a lot bigger later.

Now the bit that surprised me. I made a second call straight after the first:

```python
response = model.invoke("What did I just ask you?")
print(response.content)
```

```text
You asked: “What did I just ask you?”
```

It isn't joking. As far as the model can tell, that sentence is the first thing I have ever said to it. The question about engineers is gone, because nothing is kept between calls. So when ChatGPT remembers what you said earlier in a conversation, something outside the model must be sending your earlier messages back in every time. We'll build that part ourselves further down.

![Your question, 18 tokens in, goes to the model and its answer, 32 tokens out, comes back. An empty dashed box under the model says nothing kept.](fig02.png)
*One call: a question in, an answer out, and nothing kept afterwards.*

## From a model to an agent

LangChain's main function is `create_agent`. You give it a model and it gives you back an **agent**. The shortest definition I've come across is Simon Willison's: an agent runs tools in a loop to achieve a goal. We don't have any tools yet, so for now ours is a model with one extra thing, a **system prompt**:

```python
from langchain.agents import create_agent

agent = create_agent(
    model=model,
    system_prompt="You are a job-hunt assistant. Be brief and practical.",
)
```

The system prompt is an instruction that gets sent to the model ahead of every question. The person chatting never sees it, but it's the reason one assistant is terse and another one won't stop talking.

Calling an agent looks a little different from calling a model:

```python
result = agent.invoke({"messages": [{"role": "user", "content": "I have an interview tomorrow. One tip?"}]})

for message in result["messages"]:
    print(type(message).__name__, "|", message.content)
```

```text
HumanMessage | I have an interview tomorrow. One tip?
AIMessage | Prepare a **60-second “Tell me about yourself”** answer tonight.
...
```

You pass in a list of messages and you get a list of messages back: mine, then the model's. Hang on to that list, because it's the most important thing in this whole post. Right now it has two messages in it. A few sections from now it will have seventeen.

To be straight about it, this agent can't do anything the bare model couldn't. It needs a tool.

![A box labelled the agent, your program. Inside it, arrows loop from the model to two tools and back again.](fig03.png)
*An agent is your program: a model, some tools, and a loop around them.*

## A tool is a function with a description

Job hunting means searching, so the tool I want is a web search. I'm using Tavily, a search service built for exactly this (`pip install tavily-python`). You need a key from them, and their free tier is really good: 1,000 searches a month and no credit card, which is far more than you'll use while learning.

```python
from langchain.tools import tool
from tavily import TavilyClient

tavily = TavilyClient()

@tool
def web_search(query: str) -> str:
    """Search the web. Use this for anything recent, like current job openings or company news."""
    results = tavily.search(query, max_results=3)["results"]
    return "\n".join(f"{r['title']}: {r['content'][:200]}" for r in results)
```

It's a normal Python function. A search query goes in, and the title and first 200 characters of the top three results come out. The only LangChain thing here is `@tool` on top, and it's worth seeing what that does:

```python
print("name:       ", web_search.name)
print("description:", web_search.description)
print("inputs:     ", web_search.args)
```

```text
name:        web_search
description: Search the web. Use this for anything recent, like current job openings or company news.
inputs:      {'query': {'title': 'Query', 'type': 'string'}}
```

Those three things are all the model is ever told about my function: what it's called, what it's for, and what input it wants. It never sees the body. It has no idea I'm using Tavily, or that I cut each result to 200 characters.

So as far as the model is concerned, a **tool** is a name and a description. And the description came from the **docstring**, the line in triple quotes that Python programmers normally write for each other. Here I'm writing it for the model, since it's all the model has to go on when it decides whether my function is the one it needs. That matters more than it sounds, and I'll break it on purpose later to show you.

![On the left, the full web_search function. On the right, what the model sees: the name web_search, the description, and the input query, a string. The code itself never reaches it.](fig04.png)
*I wrote a whole function. The model is shown three things about it, and never the code.*

## What a tool call really is

Now give the agent the tool, and ask it something it can't possibly know:

```python
agent = create_agent(
    model=model,
    tools=[web_search],
    system_prompt="You are a job-hunt assistant. Be brief and practical.",
)

result = agent.invoke({"messages": [{"role": "user", "content":
    "Name one company with a machine learning engineer opening in Mumbai right now. One search is enough. One line."}]})
```

This time I printed everything each message carries, not only its text:

```text
HumanMessage
   content:      Name one company with a machine learning engineer opening in Mumbai right now. ...
AIMessage
   tool_calls:   [{'name': 'web_search', 'args': {'query': 'machine learning engineer opening Mumbai jobs'}, 'id': 'call_bdKF...', 'type': 'tool_call'}]
ToolMessage
   content:      800 Machine Learning Job Vacancies in Mumbai, Maharashtra | Indeed: ...
   tool_call_id: call_bdKF...
AIMessage
   content:      Passion 3DWorld — Machine Learning roles listed in Mumbai on Indeed.
```

Look at the second message. The model's reply has no text in it at all. What it sent back is a little form: the name of my tool, a search query it came up with, and an id. That's a **tool call**, and the thing to understand is that it is still only text. The model hasn't searched for anything. It can't.

The way I think about it, the model is a smart friend on the phone who has no internet. They can't look anything up, but they can say "can you search for *machine learning engineer opening Mumbai jobs* and read me what comes up?" That's all a tool call is. It's the model asking.

The third message is my program doing what it was asked. LangChain saw the request, ran my `web_search` function with that query, and put what came back into a **tool message**. Then it called the model a second time with all three messages, and now that the search results were sitting right there in front of it, the model could write the answer.

![](clip-a.mp4)
*The model writes a request. My program runs the search and brings the result back, with the same id on both.*

So the model never touched the internet. It asked, and my code did the searching. Once I saw that printed out, a lot of the mystery around "AI agents" went away for me.

The id, by the way, is there so that answers can be matched to requests. It looks pointless with a single search. It stops looking pointless in the next section.

## The loop

Here's where it got interesting. I asked for something that needs two steps: "Find one company hiring machine learning engineers in Mumbai right now, then find out what that company does. Two lines."

I expected two searches. This is the list of messages that came back, trimmed:

```text
1. HumanMessage: Find one company hiring machine learning engineers in Mumbai right now, then find out ...
2. AIMessage: asks for web_search({'query': 'machine learning engineer jobs Mumbai hiring company'})
3. ToolMessage: Best Machine Learning Engineer Jobs in Mumbai 2026 | Built In Mumbai: ...
4. AIMessage: asks for web_search({'query': 'site:linkedin.com/jobs "Machine Learning Engineer" "Mumbai" "hiring"'})
5. ToolMessage: Machine Learning Jobs in India (15000+ Open Roles): ...
...
10. AIMessage: asks for web_search({'query': '"Machine Learning Engineer" "Mumbai" "careers" "Baker Hughes"'})
10. AIMessage: asks for web_search({'query': '"Machine Learning Engineer" "Mumbai" "JPMorgan" careers'})
10. AIMessage: asks for web_search({'query': '"Machine Learning Engineer" "Mumbai" "Revolut"'})
...
17. AIMessage: JForce Solutions is hiring a Machine Learning Engineer in Vile Parle, Mumbai.
JForce Solutions provides IT services, consulting, and training platforms, ...
model calls: 7
tokens used: 6955
```

Nine searches, seventeen messages and seven separate calls to the model, for one question. Nobody told it to do any of that. The first search came back with a generic job board page, so it tried a different query, then another. In message 10 it asked for three searches at once, which is what those ids are for. It kept going until it had a company name and a description it was satisfied with.

What's running here is called the **agent loop**, and it's short enough to say in one breath: call the model; if it asked for a tool, run the tool, add the result to the list, and call the model again; when it answers in plain text, stop. LangChain runs that loop for you, and that is most of what `create_agent` is.

![](clip-b.mp4)
*The model asks, the search runs, the result goes back, and round again: nine searches and seven model calls for one question.*

Two things about it are easy to miss.

The first is that every one of those seven calls was sent the whole list so far. It has to be, because the model remembers nothing between calls (the "what did I just ask you" thing), so the list is the only way it knows what it already tried. That's why this cost 6,955 tokens when the single call earlier cost 50. A long loop gets expensive quickly.

The second is that I can't vouch for the answer. The search turned up a listing for a company called JForce Solutions, and I haven't checked that it is real or current. The model wrote a confident sentence from whatever the search returned, and it would have written an equally confident one from a bad result.

## Why it forgets, and how it remembers

An assistant should know who it's talking to, so I told it. (The small `ask` function just saves me typing the same `invoke` line over and over.)

```python
def ask(agent, text, config=None):
    result = agent.invoke({"messages": [{"role": "user", "content": text}]}, config)
    return result["messages"][-1].content

print(ask(agent, "I'm Yash. I know Python and SQL, and I'm looking in Mumbai. Just say noted."))
print(ask(agent, "Which city am I looking in?"))
```

```text
Noted.
I’m not sure yet—what city are you targeting for your job search?
```

It said "Noted" and then immediately didn't know. By now you can probably guess why. Each `invoke` starts a brand-new list with only the one message in it, and the model itself keeps nothing. The message with Mumbai in it was in a list that no longer exists.

The fix is to save the list and reuse it. LangChain does that if you add two things:

```python
from langgraph.checkpoint.memory import InMemorySaver

agent = create_agent(model=model, system_prompt=PROMPT, checkpointer=InMemorySaver())
yash = {"configurable": {"thread_id": "yash"}}

print(ask(agent, "I'm Yash. I know Python and SQL, and I'm looking in Mumbai. Just say noted.", yash))
print(ask(agent, "Which city am I looking in?", yash))
```

```text
Noted.
Mumbai.
```

The **checkpointer** saves the message list after every step. The **thread** id is the name it's saved under. When my second question arrives under "yash", LangChain pulls out the saved list, adds the new question to the end, and sends the lot to the model. (That `{"configurable": ...}` dictionary is clunky, but it's only how the id gets passed in.)

Change the id and you're in a different conversation:

```python
someone_else = {"configurable": {"thread_id": "someone-else"}}
print(ask(agent, "Which city am I looking in?", someone_else))
```

```text
I’m not sure yet—which city are you targeting for your job search?
```

![](clip-c.mp4)
*Without memory the second question arrives alone. With it, the saved messages are sent along, filed under a thread id.*

I think this is the most misunderstood part of the whole thing, so it's worth saying carefully. The model still doesn't remember me. It didn't learn that I'm in Mumbai. It gets told again, on every single call, by a program that kept the transcript. "Memory" is a saved list.

One catch: `InMemorySaver` keeps that list in RAM, so it's gone when the script exits. There are versions that write to a database, which is what you'd use for anything real.

## Getting an answer you can use

So far every answer has been a sentence, which is fine if I'm the one reading it. But say I want to collect ten leads into a spreadsheet. I'd be picking the company name out of each sentence by hand. It's much easier to ask for fields:

```python
from pydantic import BaseModel

class JobLead(BaseModel):
    company: str
    role: str
    city: str
    why_it_fits: str

agent = create_agent(
    model=model,
    tools=[web_search],
    system_prompt="You are a job-hunt assistant. Be brief and practical.",
    response_format=JobLead,
)

result = agent.invoke({"messages": [{"role": "user", "content":
    "I know Python and SQL and I'm in Mumbai. Find one current opening that fits."}]})

lead = result["structured_response"]
print(lead.company, "|", lead.role, "|", lead.city)
```

```text
Portcast | Data Analyst | Mumbai / Remote-friendly
```

I described the shape I wanted as a small class (pydantic comes installed with LangChain), passed it as `response_format`, and got back an actual `JobLead` object with those four fields filled in. This is called **structured output**.

![On the left, a paragraph with Portcast, Analyst and Mumbai buried in it. On the right, the same answer in fields: company Portcast, role Data Analyst, city Mumbai / Remote-friendly, why_it_fits Python and SQL.](fig05.png)
*The same answer twice. On the left I have to read it; on the right my code can.*

What you're guaranteed is the shape. You are not guaranteed that the contents are true. Notice the city came back as "Mumbai / Remote-friendly", which isn't quite a city, and I haven't verified that the opening exists. It's a lead to go and check.

## What goes wrong

Two failures are worth seeing once, because you'll hit both.

**A bad description.** Here's my search tool again with the name and docstring wrecked. The code inside is identical.

```python
@tool
def helper(x: str) -> str:
    """Does stuff."""
    results = tavily.search(x, max_results=3)["results"]
    return "\n".join(f"{r['title']}: {r['content'][:200]}" for r in results)
```

I asked it the jobs question from the very start of this post, and got:

```text
I can’t verify this week’s Mumbai ML engineer postings without live job-board access.
```

That's almost word for word what the bare model said. It had a working web search right there and didn't use it, because "helper: Does stuff." gave it no reason to think that's what it was. When an agent ignores a tool, the description is the first place to look, well before the code.

**A loop that doesn't end.** The loop stops when the model stops asking for tools. So what if it never stops asking? I made a tool that always answers "Not reviewed yet. Check again." and told the agent to keep checking until a job application had been reviewed:

```python
agent.invoke({"messages": [{"role": "user", "content": "Has my application been reviewed?"}]},
             {"recursion_limit": 8})
```

```text
GraphRecursionError: Recursion limit of 8 reached without hitting a stop condition. ...
```

`recursion_limit` is a cap on how many steps one run may take, and it's the only thing that stopped this one. Every lap is a model call you pay for. After watching a simple question take seven of them, I'd set a low limit while experimenting.

**And one that isn't your fault: old tutorials.** LangChain 1.0 came out in October 2025 and changed how agents are built, and a lot of what you'll find by searching was written before that. If a tutorial has any of these, it's from the old world:

- `from langgraph.prebuilt import create_react_agent` (now `from langchain.agents import create_agent`)
- `prompt=` when creating the agent (now `system_prompt=`)
- `from langchain.chains import ...` or `LLMChain` (moved to a separate package, `langchain-classic`; the import fails on version 1)
- `initialize_agent` or `AgentExecutor` (also moved out; not where you'd start today)

![Signs of an outdated tutorial: create_react_agent, langchain.chains and initialize_agent, all crossed out. Today it is from langchain.agents import create_agent.](fig06.png)
*Three names that date a tutorial, and the import that replaced them. Checked October 2026.*

## The whole thing

Here's all of it in one place:

```python
from langchain.agents import create_agent
from langchain.chat_models import init_chat_model
from langchain.tools import tool
from langgraph.checkpoint.memory import InMemorySaver
from tavily import TavilyClient

tavily = TavilyClient()

@tool
def web_search(query: str) -> str:
    """Search the web. Use this for anything recent, like current job openings or company news."""
    results = tavily.search(query, max_results=3)["results"]
    return "\n".join(f"{r['title']}: {r['content'][:200]}" for r in results)

assistant = create_agent(
    model=init_chat_model("openai:gpt-5.5"),
    tools=[web_search],
    system_prompt="You are a job-hunt assistant. Be brief and practical.",
    checkpointer=InMemorySaver(),
)

me = {"configurable": {"thread_id": "yash"}}

def ask(text):
    result = assistant.invoke({"messages": [{"role": "user", "content": text}]}, me)
    print("you:      ", text)
    print("assistant:", result["messages"][-1].content, "\n")

ask("I'm Yash. I know Python and SQL, and I'm looking in Mumbai. Just say noted.")
ask("Find one current opening that fits me. One line.")
ask("What does that company do? One line.")
```

```text
you:       I'm Yash. I know Python and SQL, and I'm looking in Mumbai. Just say noted.
assistant: Noted.

you:       Find one current opening that fits me. One line.
assistant: Data/Research Analyst — PCDS Infotech, Mumbai hybrid; Python + SQL fit; apply via Indeed/company site.

you:       What does that company do? One line.
assistant: PCDS Infotech appears to be an IT services company offering software development, web development, and related IT solutions.
```

That's the whole assistant: one function with four arguments. "Fits me" works because of the checkpointer, and so does "that company". The opening is whatever the search turned up when I ran it, so you'll get something else.

![The four arguments of create_agent and what each one adds to your program: model, the model; tools, web_search; system_prompt, "be brief"; checkpointer, a drawer labelled yash that holds the saved messages.](fig07.png)
*Each argument adds one part: a model, a tool, instructions, and a memory.*

What stuck with me after printing all of this out is how little the model does. It writes text. Sometimes the text is an answer and sometimes it's a request for a search, and everything else (the searching, the looping, the remembering) is ordinary code that LangChain runs for you. Once you've seen the message list, an "agent" stops being mysterious.

Two names you'll run into next. **LangGraph** is the layer underneath `create_agent`. It's what actually runs the loop, and you don't need to learn it to use LangChain. **LangSmith** is a separate tool that records each run and shows you every step, which beats printing message lists the way I've been doing.

In the next posts I'll go further: connecting an agent to tools that live on other servers, sharing data between steps, agents that call other agents, and making one ask a human before it does anything risky.

If the words went by quickly, here they all are:

- **model**: text in, text out
- **message**: one item in the conversation (human, AI or tool)
- **token**: the chunks of text a model counts and bills in
- **agent**: a model that runs tools in a loop
- **system prompt**: standing instructions the user doesn't see
- **tool**: a function the model can ask for, known to it only by name and description
- **docstring**: where that description comes from
- **tool call**: the model's request to run a tool
- **tool message**: the result, sent back to the model
- **agent loop**: call the model, run what it asks for, repeat until it answers
- **checkpointer**: saves the message list between calls
- **thread**: the id one conversation is saved under
- **structured output**: an answer in fields you chose
- **recursion limit**: a cap on the steps in one run

Thank you :)

## Quick answers

**What is LangChain?**

LangChain is a framework, for Python and JavaScript, for building programs around a language model. Its main function, `create_agent`, runs the loop between the model and your tools.

**What is the difference between a chatbot and an AI agent?**

A chatbot only writes text back. An agent can also ask your program to run a tool, such as a web search, and read the result before it answers.

**Does an AI model remember what you told it?**

No. The model keeps nothing between calls. A program saves your messages and sends them all again each time, and that saved list is what people call memory.

**Why does my LangChain agent ignore a tool?**

Look at the tool’s description first. The model sees only its name, its description and its inputs, so a vague description gives it no reason to use the tool.

**Why do old LangChain tutorials stop working?**

LangChain 1.0 came out in October 2025 and changed how agents are built. Use `create_agent` from `langchain.agents` in place of `create_react_agent` or `AgentExecutor`.

**Why do agents use so many tokens?**

Every call sends the whole conversation so far. One question in this post took seven calls and 6,955 tokens, against 50 tokens for a single short call.

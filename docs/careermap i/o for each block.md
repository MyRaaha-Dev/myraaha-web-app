# CareerMap — Fully Expanded Block-Level Input/Output Specification

I am expanding the **entire exact block set represented in the PDF flow**, without attaching it to Aarav or any other persona.

I am keeping the distinction between **what the PDF explicitly contains** and the **field-level operational expansion** needed to make those blocks implementable. The PDF explicitly establishes the two parallel universes, the Blue Dot, RAG hierarchy, Path Finder, persistent navigation/support layer, year-by-year blocks, repeated exploration blocks, and the cross-module data architecture.

---

# 0. The four directions every CareerMap block has

Every block should be understood as a four-way interface:

```text
                         RAG / DATA ENGINE
                                │
                         WORLD DATA IN
                                │
                                ▼
USER DATA IN ─────────► CAREERMAP BLOCK ─────────► USER OUTPUT
                                │
                                ▼
                         STATE / DATA OUT
                                │
                                ▼
                         RAG / DATA ENGINE
```

That gives four explicit contracts:

### A. User → CareerMap

Everything originating from the user:

- profile
- education
- selections
- searches
- clicks
- likes/dislikes
- assessment responses
- behaviour
- learning activity
- skill performance
- project activity
- mentor interactions
- community activity
- internship/job activity
- reflections
- emotions
- goals
- constraints
- decisions
- completed milestones

### B. RAG/Data Engine → CareerMap

Everything originating from the external/internal world model:

- taxonomy
- relationships
- eligibility
- requirements
- education pathways
- role information
- skill requirements
- learning resources
- projects
- mentors
- communities
- internships
- jobs
- salary
- hiring demand
- automation signals
- institution information
- market information
- route structures
- deadlines
- prerequisites
- current availability

### C. CareerMap → User

Everything the user sees/receives:

- recommendations
- explanations
- comparisons
- choices
- pathways
- route maps
- progress
- gaps
- requirements
- learning content
- projects
- mentors
- communities
- opportunities
- warnings
- reminders
- rerouting
- support

### D. CareerMap → RAG/Data Engine

Everything the platform learns/records:

- exploration
- preferences
- selections
- completion
- progress
- confidence
- affinity
- behavioural signals
- skill evidence
- decision state
- destination state
- route state
- opportunity activity
- feedback
- emotional signals
- re-routing triggers

---

# PART I — ENTRY + HIERARCHY

The PDF begins with `User enters careermap` followed by `CareerMap Hierarchy Display`.

---

# 1. USER ENTERS CAREERMAP

## User-side input

### Identity

- user ID
- account/session ID
- name/display name
- age/date of birth, where applicable
- identity/profile attributes

### Current educational state

- current educational level
- grade/year
- board
- programme
- course
- current institution

### Geography

- country
- state
- district
- city/locality
- current residence
- education location where relevant

### Existing state

For a returning user:

- previously selected careers
- previous pathways
- previous roadmap
- completed steps
- current progress
- current gaps
- saved colleges
- saved jobs
- active projects
- active mentorship
- existing Living Resume
- existing SelfGraph

### Current session context

- entry source
- device/session
- previous page
- intended action
- referral/context

## RAG/Data Engine input

### Education world

- education hierarchy
- board registry
- stream registry
- subject registry
- branch registry
- degree registry
- exam registry
- college registry
- university registry

### Career world

- sector hierarchy
- industry hierarchy
- domain hierarchy
- career cluster hierarchy
- career pathway hierarchy
- role registry

### User-state context

- previous recommendations
- previous route state
- current data version
- current recommendation version
- current taxonomy version

## CareerMap output to user

- CareerMap landing state
- current journey summary
- current position
- active destination, if any
- active roadmap, if any
- available exploration options
- available re-entry points

## CareerMap output to engine

- session initialized
- current state loaded
- active journey loaded
- user context bound to session
- current state timestamp
- latest state version

---

# 2. CAREERMAP HIERARCHY DISPLAY

The PDF places the hierarchy display above the two major data universes.

## User input

- node opened
- taxonomy navigated
- category selected
- search
- filter
- zoom/navigation behaviour
- selected hierarchy level
- expanded/collapsed nodes

## RAG input

### Hierarchy data

- parent-child relationships
- sibling relationships
- cross-taxonomy relationships
- node metadata
- node IDs
- aliases
- descriptions
- eligibility links
- prerequisite links
- geographic links

## User output

A unified visual representation of:

- where the user currently is
- what surrounds them
- upstream possibilities
- downstream possibilities
- related education nodes
- related career nodes

## Engine writeback

- hierarchy traversal
- frequently viewed nodes
- node affinity
- selected nodes
- navigation patterns
- search terms
- abandoned nodes

---

# PART II — USER-SIDE EDUCATION UNIVERSE

The PDF explicitly calls this **Universe of Education & Curiosity Compass (User Side Data)**.

---

# 3. ALL EDUCATION BOARDS

## User input

- current board
- board searched
- board viewed
- board compared
- board selected
- board rejected
- reasons/preferences where captured

## RAG input

- board master
- board aliases
- board type
- board jurisdiction
- education levels covered
- subjects
- streams
- board-specific combinations
- board-specific eligibility
- downstream academic mappings

## User output

- board options
- board details
- comparison
- fit/context
- consequences of board choice
- downstream compatibility

## Engine writeback

- current board
- preferred boards
- rejected boards
- board confidence
- board-related exploration behaviour

---

# 4. ALL STREAMS

## User input

- stream explored
- stream compared
- stream preferred
- stream selected
- stream rejected
- reason for rejection, if captured

## RAG input

- complete stream catalogue
- stream eligibility
- subject combinations
- branch compatibility
- degree compatibility
- exam compatibility
- career compatibility
- restrictions

## User output

For each stream:

- what it contains
- relevant subjects
- downstream branches
- degrees
- exams
- careers
- constraints
- alternatives

## Engine writeback

- stream affinity
- stream selection
- confidence
- current stream state
- future-stream candidates

---

# 5. ALL BRANCHES

## User input

- branch viewed
- branch searched
- branch compared
- branch saved
- branch selected
- branch rejected

## RAG input

- branch master
- branch descriptions
- programme structures
- degree association
- institution availability
- exam requirements
- career mappings
- prerequisite subjects

## User output

- branch details
- comparison
- eligible branches
- recommended branches
- downstream career possibilities

## Engine writeback

- branch preference
- branch selection
- branch confidence
- branch exploration signals

---

# 6. ALL SUBJECTS

## User input

- current subjects
- subjects explored
- subjects preferred
- combinations explored
- combination selected

## RAG input

- subject master
- board-specific availability
- stream compatibility
- branch relationships
- exam relationships
- career relationships

## User output

- available subjects
- compatible combinations
- downstream implications
- subject comparisons

## Engine writeback

- subject preference
- selected combination
- subject interest
- subject confidence

---

# 7. ALL EXAMS

## User input

- exams searched
- exam details viewed
- exam compared
- exam selected
- exam preparation activity
- result/completion data

## RAG input

- exam master
- eligibility
- age requirements
- academic requirements
- subject requirements
- exam pattern
- syllabus
- schedule
- application deadlines
- linked institutions/programmes
- mandatory/optional relationship
- route relationships

## User output

- applicable exams
- exam details
- requirements
- preparation requirements
- deadlines
- gate status

## Engine writeback

- selected exams
- preferred route
- preparation state
- readiness
- result
- completion
- failed/missed gate
- next eligible attempt

---

# 8. ALL COLLEGES

## User input

- location
- budget
- hostel requirement
- scholarship requirement
- desired branch
- desired degree
- college search
- views
- comparison
- shortlist
- rejection
- final selection

## RAG input

- college master
- university relationship
- programmes
- branches
- fees
- scholarships
- hostel
- location
- eligibility
- exams
- admission process
- deadlines
- outcomes
- infrastructure
- career links

## User output

- college discovery
- filtering
- college details
- compare
- eligibility
- shortlist
- acceptance/rejection

## Engine writeback

- college interest
- shortlisted colleges
- rejected colleges
- chosen college
- preference weights

The PDF explicitly contains the downstream college workflow: suggested universities, colleges under universities, details, eligibility verification, comparison and selection.

---

# 9. OTHER EDUCATIONAL PARAMETERS

## User input

Potential parameter groups:

### Financial

- budget
- fees tolerance
- scholarship dependence
- financing preference

### Geographic

- current location
- preferred location
- willing to relocate
- distance tolerance

### Accommodation

- hostel required
- hostel preference
- commuting preference

### Accessibility

- physical accessibility
- assistive requirements
- learning accommodations

### Lifestyle

- campus preference
- urban/rural preference
- institution size
- environment preference

### Academic

- preferred workload
- duration tolerance
- degree duration

## RAG input

- institutions matching constraints
- fees
- scholarships
- accommodation
- locations
- accessibility
- programme characteristics

## User output

- filtered options
- constraint trade-offs
- recommendations

## Engine writeback

- preference profile
- hard constraints
- soft preferences
- changed constraints

---

# PART III — CURIOSITY COMPASS + BLUE DOT

The PDF states that Curiosity Compass conclusions give the user's current location in the educational world, represented by the Blue Dot.

# 10. CURIOSITY COMPASS

## User input

### Explicit assessment data

- answers
- rankings
- ratings
- forced choices
- preferences
- self-descriptions

### Interaction data

- selection
- skip
- revisit
- time spent
- completion
- hesitation
- pattern of choices

### Reflection data

- reasons
- comments
- emotions
- confidence
- uncertainty

### Exploration data

- careers opened
- domains explored
- options saved
- options rejected

## AI/RAG input

### Assessment model

- construct definitions
- assessment interpretation
- psychometric mappings

### Career knowledge

- role vectors
- career clusters
- skills
- educational relationships

### User history

- previous assessments
- previous interactions
- longitudinal changes

## User output

- assessment conclusions
- interest map
- identity map
- broad areas
- areas to explore
- potential-fit directions
- uncertainty areas

## Engine output

- profile vector
- domain affinity
- career affinity
- interest confidence
- aptitude signals
- behavioural signals
- identity signals
- change over time

---

# 11. CURIOSITY COMPASS CONCLUSIONS

This is the interpretation layer between raw assessment and current-location representation.

## Input

- Curiosity Compass raw signals
- education state
- explored options

## Engine processing

- aggregate constructs
- compare with education-world nodes
- determine likely fit
- determine uncertainty
- map user to relevant education territory

## User output

- current educational-world position
- broad direction
- fit explanation

## Engine output

- normalized educational-state representation
- fit score/confidence
- current-position classification

---

# 12. BLUE DOT

## Inputs

- current user educational state
- Curiosity Compass conclusion
- geography/context if relevant
- education hierarchy

## RAG input

- complete education topology
- node relationships
- user-state mapping rules

## User output

A current-location marker.

## Engine output

A durable:

```text
CURRENT_USER_LOCATION_NODE
```

with attributes such as:

- level
- board
- stream state
- subject state
- education context
- exploration context
- fit state
- confidence

---

# PART IV — RAG DATA PIPELINE

The PDF's App-Side Data chain is:

**Sectors → Sub-Sectors → Industry Families → Industry sub-types → Domains → Sub-Domains → Functions → Career Clusters → Career Pathways → other taxonomies → Job Roles.**

---

# 13. ALL SECTORS

## User input

- sector search
- exploration
- comparison
- selection
- rejection

## RAG input

- sector master
- descriptions
- hierarchy
- related sectors
- roles
- domains
- market/demand data

## User output

- sector map
- sector details
- comparison
- opportunities

## Engine output

- sector affinity
- selected sector
- sector exploration history

---

# 14. ALL SUB-SECTORS

## User input

- sub-sector exploration
- views
- comparison
- selection

## RAG input

- sub-sector master
- parent sector
- related industries
- related domains
- roles
- market data

## User output

- sub-sector options
- comparisons
- explanations

## Engine output

- preference
- affinity
- selection state

---

# 15. ALL INDUSTRY FAMILIES

## User input

- industry family search/exploration/selection

## RAG input

- industry family hierarchy
- sector relationship
- subtype relationship
- domain relationship
- role relationship

## User output

- industry family options
- comparisons
- downstream routes

## Engine output

- industry-family affinity
- preference
- selection

---

# 16. ALL INDUSTRY SUB-TYPES

## User input

- subtype exploration
- views
- saves
- selection

## RAG input

- subtype taxonomy
- parent industry
- domains
- roles
- skills
- demand

## User output

- subtype options
- details
- related roles

## Engine output

- subtype affinity
- selected subtype
- exploration patterns

---

# 17. ALL DOMAINS

## User input

- domain search
- exploration
- preferences
- selection

## RAG input

- domain master
- related industries
- roles
- pathways
- skills
- market signals

## User output

- domain options
- recommendations
- details
- comparisons

## Engine output

- domain affinity
- preferred domain
- selected domain

---

# 18. ALL SUB-DOMAINS

## User input

- exploration
- comparison
- selection

## RAG input

- sub-domain hierarchy
- domain relation
- functions
- roles
- skills

## User output

- specific sub-domain options
- descriptions
- related roles

## Engine output

- sub-domain affinity
- selected sub-domain

---

# 19. ALL FUNCTIONS

## User input

- function exploration
- preferences
- selection

## RAG input

- function taxonomy
- sub-domain relationships
- roles
- skill requirements

## User output

- function options
- comparison
- relevance

## Engine output

- function affinity
- selected function

---

# 20. ALL CAREER CLUSTERS

## User input

- cluster exploration
- selection
- comparison

## RAG input

- cluster definitions
- role membership
- similarity
- pathway relationships

## User output

- cluster-level landscape
- related roles
- related pathways

## Engine output

- cluster affinity
- cluster selection

---

# 21. ALL CAREER PATHWAYS

## User input

- pathway exploration
- pathway selection
- pathway comparison

## RAG input

- pathway graph
- prerequisite chain
- skills
- education
- exams
- roles
- milestones

## User output

- pathway structure
- route alternatives
- prerequisites
- milestones

## Engine output

- chosen pathway
- pathway progress
- pathway deviation
- route confidence

---

# 22. ALL OTHER TAXONOMIES

## User input

- traversal
- search
- selection
- comparison

## RAG input

- whichever taxonomy layer is relevant

## User output

- taxonomy-specific information

## Engine output

- exploration and preference data
- selected node state

---

# 23. ALL JOB ROLES

## User input

- search
- view
- compare
- save
- like/dislike
- selection
- target designation

## RAG input

- role description
- requirements
- skills
- education
- experience
- domain
- industry
- sector
- salary
- demand
- related roles
- transition roles

## User output

- role information
- fit
- requirements
- career path
- related roles
- market context

## Engine output

- role affinity
- target role
- alternative roles
- destination candidates

The PDF explicitly describes user role preferences and role recommendations in the wider Career Explorer architecture.

---

# PART V — PATH FINDER + SUPPORT INFRASTRUCTURE

# 24. PATH FINDER

The PDF explicitly defines Path Finder as **multiple paths suggestion**.

## User inputs

### Starting point

- current education position
- current career state
- current skills
- current experience

### Destination

- selected career
- selected role
- desired domain
- desired sector
- desired industry

### Constraints

- budget
- time
- location
- education preference
- exam tolerance
- risk tolerance
- lifestyle preference

### Decisions

- route selected
- route rejected
- route modified

## RAG inputs

### Source

- current node

### Destination

- target node

### Graph

- education graph
- skill graph
- role graph
- exam graph
- institution graph

### Constraints

- eligibility
- cost
- time
- availability
- market

## User outputs

Multiple route options with:

- sequence
- milestones
- gates
- learning
- institutions
- opportunities
- estimated progress
- possible alternatives

## Engine outputs

A structured route object:

```text
route_id
source_node
destination_node
steps[]
dependencies[]
gates[]
skills[]
education[]
opportunities[]
estimated_timeline
estimated_cost
confidence
status
```

---

# 25. CAREER THERAPIST

The PDF explicitly shows inputs from Roadmaps, Learning Library, Mentorship, Jobs, Projects, SkillStacker, moodboard/journal, previous therapist data, SelfGraph, Peer Circles and Living Resume.

## User inputs

- emotional statement
- problem
- concern
- reflection
- request for support
- response to intervention

## System inputs

- current roadmap stage
- delayed tasks
- failed tasks
- skipped tasks
- project frustration
- mentor interactions
- job outcomes
- SkillStacker state
- SelfGraph state
- peer interactions
- Living Resume state
- previous therapy conversations

## RAG/AI inputs

- therapeutic knowledge layer
- journey context
- behavioural/emotional signals

## User outputs

- conversation
- explanation
- emotional support
- coping/reflection
- next touchpoint
- escalation/mentor suggestion

## Engine outputs

- emotional-state signal
- recurring concern
- intervention history
- support outcome
- risk signal
- recommended next module/touchpoint

---

# 26. TOLL BOOTHS

The PDF explicitly calls them mandatory stops.

## User inputs

- application
- document data
- exam result
- completion evidence
- academic result
- internship completion
- graduation status

## RAG inputs

- gate rules
- prerequisite rules
- eligibility
- deadlines
- attempts
- required documents

## User outputs

- eligible
- not eligible
- pending
- passed
- failed
- missing requirement
- next gate

## Engine outputs

- gate state
- verified milestone
- blocked route
- unlocked route
- outstanding dependency

---

# 27. ROADS/STREETS

The PDF defines these as mapping connections between two things.

## User input

- node A
- node B
- desired relationship/exploration

## RAG input

- prerequisite graph
- similarity graph
- transition graph
- dependency graph

## User output

- "A connects to B"
- direct/indirect path
- explanation of connection

## Engine output

- viewed relationship
- selected relationship
- transition signal

---

# 28. MAJOR LANDMARKS

## User input

- relevant geography
- institution/company interest

## RAG input

- recognized institutions
- major employers
- major education/career milestones
- landmark metadata

## User output

- landmark display
- importance
- relation to journey

## Engine output

- landmark interaction
- geographic preference
- aspiration signal

---

# 29. STREET LEVEL POIs

The PDF explicitly groups these around shops/rest etc.

## User input

- location
- domain
- journey stage
- current activity

## RAG input

- nearby institutions
- courses
- hackathons
- mentors
- clubs
- events
- communities

## User output

- nearby resources
- nearby activity
- directions/context

## Engine output

- local preference
- local engagement

---

# 30. POINTS OF INTEREST

## User input

- current exploration

## RAG input

- resources
- reviews
- explanations
- stories
- opportunities
- supporting content

## User output

- contextual information
- resource cards
- reviews
- actions

## Engine output

- resource engagement
- save
- click
- review interaction

---

# 31. SIMPLE CHALLENGES FOR EXPLORATION + LEARNING + APPLICATION

The PDF explicitly links this to **Explore + Skill Studio**.

## User input

- challenge chosen
- start
- interaction
- answer
- submission
- completion
- feedback

## RAG input

- challenge library
- difficulty
- skills
- domain
- prerequisites
- target journey stage

## User output

- challenge
- hints
- feedback
- score/result
- next challenge

## Engine output

- skill evidence
- learning evidence
- behavioural signal
- confidence
- completion

---

# 32. BASIC LEARNING ABOUT EXPLORED OPTIONS

## User input

- explored career/domain/institution/etc.
- content engagement
- completion

## RAG input

- contextual learning materials
- explanations
- videos
- articles
- documents
- role information

## User output

- basic understanding
- contextual explanation
- recommended resources

## Engine output

- knowledge progression
- content preferences
- completion
- interest reinforcement/reduction

---

# PART VI — CAREER NAVIGATOR BLOCKS

# 33. CAREER NAVIGATOR — EXPLORE OPTIONS

## User inputs

- search
- browse
- click
- save
- like
- dislike
- compare
- select
- revisit

## RAG inputs

- candidates
- taxonomy
- similarity
- fit
- market
- relationships
- user-specific recommendation scores

## User outputs

- personalized cards
- recommendations
- compare
- filters
- exploration interface

## Engine outputs

- explicit preference
- implicit preference
- exploration depth
- search intent
- recommendation response

---

# 34. STREAM EXPLORATION

## User input

- stream interest
- subject preference
- current academics
- comparison activity

## RAG input

- stream definitions
- subject combinations
- eligibility
- downstream branches
- degrees
- careers

## User output

- stream details
- comparison
- downstream possibilities

## Engine output

- stream affinity
- compatibility
- decision confidence

---

# 35. SUBJECT EXPLORATION

## User input

- subject view
- subject comparison
- interest
- selection

## RAG input

- subject master
- board availability
- stream compatibility
- branch/degree relationships
- exam relationships

## User output

- subject options
- combinations
- downstream effects

## Engine output

- subject preference
- selected subject
- eligibility state

---

# 36. BRANCH EXPLORATION

## User input

- branch view
- comparison
- saved branch
- rejection
- selection

## RAG input

- branch database
- programmes
- careers
- eligibility
- institutions

## User output

- branches
- details
- comparisons
- career implications

## Engine output

- branch affinity
- selected branch
- alternative branches

---

# 37. EXAM EXPLORATION

## User input

- search
- comparison
- save
- selection

## RAG input

- exam data
- requirements
- deadlines
- institutions
- programmes

## User output

- applicable exam universe
- requirements
- timeline

## Engine output

- exam preference
- selected exam
- planned exam route

---

# 38. CAREER EXPLORATION

## User input

- role/domain/sector/industry searches
- likes/dislikes
- views
- saves
- selections
- comparison

## RAG input

- career graph
- recommendation engine
- role database
- industry/sector/domain metadata
- demand

## User output

- recommendations
- comparisons
- role details
- route links

## Engine output

- career affinity
- exploration heat
- confidence
- selected career candidates

The PDF explicitly describes personalized domain and job-role recommendations from user preferences, dislikes, curiosity results and click mapping.

---

# 39. COLLEGES EXPLORATION

## User input

- budget
- location
- branch
- degree
- preference
- institution interactions

## RAG input

- institutions
- programmes
- fees
- scholarships
- eligibility
- outcomes

## User output

- search
- filtering
- suggestions
- compare
- details

## Engine output

- preference
- shortlist
- college selection confidence

---

# 40. UNIVERSITIES EXPLORATION

## User input

- search
- compare
- save
- selection

## RAG input

- university hierarchy
- institutions
- programmes
- locations

## User output

- university options
- affiliated colleges
- comparison

## Engine output

- university preference/selection

---

# 41. SPECIALIZATIONS EXPLORATION

## User input

- specializations viewed
- comparison
- save
- selection

## RAG input

- specialization structure
- skills
- domains
- careers
- curriculum

## User output

- specialization options
- impact on career path

## Engine output

- specialization affinity
- selected specialization

---

# 42. DEGREES EXPLORATION

## User input

- degree searches
- comparisons
- selected degree

## RAG input

- degree master
- duration
- cost
- entry
- careers
- specializations
- institutions

## User output

- degree comparisons
- pathway relationships
- degree options

## Engine output

- degree preference
- degree selection

---

# PART VII — YEAR-BY-YEAR EXACT FLOW

The PDF places the nine-year sequence from 8th through UG4.

---

# YEAR 1 — 8TH YEAR 1

Exact blocks:

**Curiosity Compass → Career Navigator (Explore options)**.

---

## 43. YEAR 1 — CURIOSITY COMPASS

### Input to block

- current profile
- assessment responses
- curiosity signals
- interest
- behaviour
- existing educational state
- exploration history, if any

### RAG/world input

- construct model
- taxonomy
- education relationships
- career relationships

### Processing/state produced

- identity signals
- interest signals
- initial aptitude signals
- uncertainty signals
- broad-fit candidates

### User output

- self-discovery
- broad options
- explanation

### Engine output

- initial profile vector
- initial affinity state

---

## 44. YEAR 1 — CAREER NAVIGATOR / EXPLORE OPTIONS

### User input

- options opened
- roles explored
- searches
- saves
- likes/dislikes

### RAG input

- career universe
- role information
- relationships
- recommendations

### User output

- exploration map
- role/career cards
- related destinations

### Engine output

- exploration history
- initial destination candidates
- interest signals

---

# YEAR 2 — 9TH YEAR 2

Exact blocks in the PDF: Curiosity Compass, Career Exploration, Colleges Exploration, Universities Exploration, Specializations Exploration, Degrees Exploration, Mentorship & Coaching, Entrance Exams Prep, Core Skills & Practice, Learning Resources Completion.

---

## 45. CURIOSITY COMPASS

### Input

Year 1 profile + new assessment/behaviour.

### RAG

Updated world mappings + interpretation.

### User output

Updated self-discovery.

### Engine output

Profile delta:

```text
previous state
+
new evidence
=
updated state
```

---

## 46. CAREER EXPLORATION

### Input

- careers explored
- search terms
- selections
- dislikes
- comparisons

### RAG

- career graph
- role data
- relationships

### User output

- expanded career universe
- personalized candidates

### Engine output

- affinity
- exploration depth
- candidate ranking

---

## 47. COLLEGES EXPLORATION

### Input

- geography
- budget
- degree/branch interest
- institution exploration

### RAG

- college database
- courses
- eligibility
- fees
- outcomes

### User output

- institution options
- comparisons

### Engine

- college preference

---

## 48. UNIVERSITIES EXPLORATION

### Input

- university search/interaction

### RAG

- universities
- programmes
- affiliated colleges

### Output

- university options

### Engine

- university preference

---

## 49. SPECIALIZATIONS EXPLORATION

### Input

- specializations examined

### RAG

- specialization graph
- skills/domains/roles

### Output

- specialization landscape

### Engine

- specialization affinity

---

## 50. DEGREES EXPLORATION

### Input

- degree search/comparison

### RAG

- degree data
- education/career relations

### Output

- degree options

### Engine

- degree preference

---

## 51. MENTORSHIP & COACHING

### Input

- mentor request
- preference
- session interaction
- feedback

### RAG

- mentor profile data
- expertise
- journey relevance

### Output

- mentor recommendations
- mentor relationship
- sessions

### Engine

- mentor match quality
- session history
- mentor-derived signals

---

## 52. ENTRANCE EXAMS PREP

### Input

- chosen exam
- preparation activity
- answers
- attempts
- performance

### RAG

- exam content
- syllabus
- difficulty
- prerequisites

### Output

- preparation
- practice
- feedback
- next material

### Engine

- readiness
- topic mastery
- completion

---

## 53. CORE SKILLS & PRACTICE

### Input

- skill selected
- practice activity
- attempt
- score
- completion

### RAG

- skill framework
- role/route requirements
- learning material

### Output

- adaptive exercises
- practice sequence
- feedback

### Engine

- skill evidence
- proficiency estimate
- skill gaps

---

## 54. LEARNING RESOURCES COMPLETION

### Input

- content selected
- content started
- time spent
- content completed
- content skipped

### RAG

- content library
- relevance tags
- domain/role/skill mapping

### Output

- resources
- learning progression

### Engine

- completion
- learning preference
- content effectiveness signal

The PDF explicitly states that Learning Library progress/completion feeds subsequent modules and the Living Resume.

---

# YEAR 3 — 10TH YEAR 3

The PDF places the following exact blocks in this stage.

---

## 55. STREAM SELECTION

### User input

- current education
- explored streams
- preferred subjects
- selection

### RAG input

- eligibility
- stream/subject relationships
- downstream routes
- career implications

### User output

- recommended streams
- selected stream

### Engine output

- definitive/provisional stream state

---

## 56. MENTORSHIP & COACHING

Input → mentor needs
RAG → mentor ecosystem
Output → mentor relationship
Engine → mentor-session data + guidance signals

---

## 57. CAREERS EXPLORATION

Input → career interactions
RAG → career graph
Output → candidates
Engine → affinity

---

## 58. JOB ROLES EXPLORATION

Input → role exploration
RAG → role graph
Output → role details/comparison
Engine → role preference

---

## 59. SECTORS EXPLORATION

Input → sector exploration
RAG → sector graph
Output → sector comparison
Engine → sector affinity

---

## 60. INDUSTRIES EXPLORATION

Input → industry exploration
RAG → industry graph
Output → industry landscape
Engine → industry preference

---

## 61. CAREER SELECTION

Input:

- career candidate set
- user choice
- ranking

RAG:

- fit
- requirements
- alternatives
- education pathways

Output:

- selected/recommended career

Engine:

- career destination candidate
- confidence
- selection rationale

---

## 62. JOB ROLE SELECTION

Input → role choice
RAG → role requirements
Output → selected role
Engine → target role

---

## 63. SUBJECT SELECTION

Input → subject choices
RAG → board/stream/branch eligibility
Output → valid combinations
Engine → selected subjects

---

## 64. ENTRANCE EXAMS PREP

Input → attempts/performance
RAG → syllabus/content
Output → preparation
Engine → readiness

---

## 65. INTERNSHIPS EXPLORATION

Input:

- internship interest
- preferred domain
- location
- timing
- application interaction

RAG:

- internship database
- eligibility
- requirements
- deadlines

Output:

- opportunities
- recommendations
- filters

Engine:

- internship preference
- readiness
- application state

---

## 66. MENTORSHIP & COACHING

Same data contract, but now contextualized around the more mature journey state.

---

## 67. MANDATORY INTERNSHIP

Input:

- required internship status
- participation
- completion evidence

RAG:

- requirement
- acceptable internship rules
- validation

Output:

- gate status

Engine:

- internship requirement fulfilled/not fulfilled

---

## 68. BRANCH SELECTION

Input:

- branch preference
- selected branch

RAG:

- branch eligibility
- programme relationships
- career relationships

Output:

- branch decision

Engine:

- branch state

---

## 69. CORE SKILLS & PRACTICE

Input → practice
RAG → skill graph/content
Output → exercises
Engine → skill evidence

---

## 70. HACKATHONS & COMPETITIONS ENROLMENT

Input:

- event preference
- registration

RAG:

- event database
- eligibility
- schedule
- domain

Output:

- eligible events

Engine:

- enrolment state
- event participation

---

## 71. BUILDING PROJECTS

Input:

- project intent
- interest
- skill gap
- creation activity

RAG:

- project templates
- skills
- domains
- roles

Output:

- project recommendation/structure

Engine:

- project record
- skill evidence

---

## 72. HACKATHONS & COMPETITIONS

Input:

- participation
- performance

RAG:

- event data

Output:

- event outcomes

Engine:

- achievement
- collaboration signal
- applied-skill evidence

---

## 73. EXAM SELECTION

Input:

- education target
- college preferences
- exam choices

RAG:

- institution requirements
- exam eligibility

Output:

- required/selected exams

Engine:

- formal exam-route state

---

## 74. LEARNING FOUNDATION

Input:

- identified knowledge gaps
- learning preferences

RAG:

- foundational curriculum

Output:

- structured foundation

Engine:

- foundation progress

---

## 75. LIVING RESUME & SELF GRAPH UPDATE

This is a major aggregation point.

### Inputs from other modules

- Curiosity Compass selections/preferences
- AI Roadmaps progress
- Learning Library progress
- Project Playground
- Mentor selection/preferences
- Job/Internship data
- moodboards
- journal
- Career Coach/Therapist
- Peer Circles

The PDF explicitly enumerates these inputs.

### Outputs

- updated Living Resume
- progress graphs
- skill evidence
- career-state evidence
- gap signals
- recommendations

The PDF explicitly states that this analysis can produce improvement, rerouting, timeline and unexplored-opportunity suggestions.

---

## 76. COMMUNITY CONNECT

Input:

- interests
- domain/role
- community searches
- participation

RAG:

- community dataset
- relevant groups

Output:

- community recommendations
- group access

Engine:

- engagement
- collaboration signal

---

## 77. FREELANCE PROJECTS

Input:

- project interest
- acceptance
- completion

RAG:

- available projects
- domain/role
- requirements

Output:

- suitable project opportunities

Engine:

- experience
- portfolio
- client/work evidence

---

## 78. ACKNOWLEDGEMENT OF COMPLETION

Input:

- stage blocks completed
- gates completed
- required milestones

RAG:

- completion criteria

Output:

- acknowledgement
- completion state

Engine:

- stage marked completed
- downstream stage unlocked

---

## 79. COLLEGE SELECTION

Input:

- shortlisted colleges
- final preference
- acceptance

RAG:

- eligibility
- admissions
- institution data

Output:

- chosen college

Engine:

- formal education destination state

---

# YEAR 4 — 11TH YEAR 4

The exact PDF blocks are Curiosity Compass, Advanced Specialization Courses, Job Applications, Living Resume & Self Graph Update.

---

## 80. CURIOSITY COMPASS

### Inputs

- previous state
- new assessment
- current exploration
- learning behaviour
- decision changes

### RAG

- current career/education taxonomy
- updated role relationships

### User output

- updated fit

### Engine output

- profile evolution

---

## 81. ADVANCED SPECIALIZATION COURSES

### Inputs

- specialization interest
- current skill level
- learning preferences

### RAG

- advanced curriculum
- skill-to-role mappings

### Output

- specialized courses

### Engine

- specialization progress
- skill gains

---

## 82. JOB APPLICATIONS

### Inputs

- opportunity interest
- eligibility
- application details

### RAG

- applicable opportunities
- requirements
- deadlines

### Output

- job/programme opportunities
- application interface

### Engine

- application record
- status
- outcome

---

## 83. LIVING RESUME & SELF GRAPH UPDATE

Aggregate:

- education progress
- skills
- learning
- projects
- applications
- mentorship
- community
- reflections

into the current career state.

---

# YEAR 5 — 12TH YEAR 5

Exact blocks: Career Exploration, Community Connect, Branch Selection, Exam Selection, Degree Selection, Specialization Selection, University Selection, College Selection.

---

## 84. CAREER EXPLORATION

Input:

- updated interests
- searches
- comparisons

RAG:

- current career world

Output:

- final/revised options

Engine:

- destination confidence

---

## 85. COMMUNITY CONNECT

Input:

- communities explored
- participation

RAG:

- community ecosystem

Output:

- relevant communities

Engine:

- engagement

---

## 86. BRANCH SELECTION

Input:

- education preferences
- career target

RAG:

- branch eligibility + route mapping

Output:

- branch choice

Engine:

- branch state

---

## 87. EXAM SELECTION

Input:

- chosen education route

RAG:

- admission requirements

Output:

- required exam set

Engine:

- exam-route state

---

## 88. DEGREE SELECTION

Input:

- degree options/preferences

RAG:

- degree data
- outcomes
- downstream career relationships

Output:

- chosen degree

Engine:

- selected degree

---

## 89. SPECIALIZATION SELECTION

Input:

- specialization options/preferences

RAG:

- role requirements
- specialization map

Output:

- selected specialization

Engine:

- specialization state

---

## 90. UNIVERSITY SELECTION

Input:

- university preferences

RAG:

- university data

Output:

- selected university

Engine:

- university state

---

## 91. COLLEGE SELECTION

Input:

- college shortlist/decision

RAG:

- institution/admission data

Output:

- selected institution

Engine:

- education destination state

---

# YEAR 6 — UG1 YEAR 6

Exact blocks: Curiosity Compass, Advanced Specialization Courses, Core Skills Practice, Domains Exploration, Sectors Exploration, Industries Exploration, Paid Projects, Jobs Exploration, Mentorship & Coaching, Building Projects, Community Connect.

---

## 92. CURIOSITY COMPASS

Input → accumulated undergraduate behaviour
RAG → updated career mappings
Output → fit re-check
Engine → evolving identity profile

## 93. ADVANCED SPECIALIZATION COURSES

Input → chosen path + gap
RAG → advanced learning
Output → courses
Engine → progression

## 94. CORE SKILLS PRACTICE

Input → practice
RAG → skill requirements
Output → tasks
Engine → skill evidence

## 95. DOMAINS EXPLORATION

Input → domain interaction
RAG → domains
Output → options
Engine → domain affinity

## 96. SECTORS EXPLORATION

Input → sector interaction
RAG → sectors
Output → options
Engine → sector affinity

## 97. INDUSTRIES EXPLORATION

Input → industry interaction
RAG → industry data
Output → options
Engine → industry affinity

## 98. PAID PROJECTS

Input → project selection
RAG → project opportunities
Output → project work
Engine → experience

## 99. JOBS EXPLORATION

Input → job search
RAG → job data
Output → jobs
Engine → readiness/application signals

## 100. MENTORSHIP & COACHING

Input → mentor interaction
RAG → mentor ecosystem
Output → mentor support
Engine → mentoring state

## 101. BUILDING PROJECTS

Input → project creation
RAG → project recommendations
Output → portfolio project
Engine → demonstrated-skill evidence

## 102. COMMUNITY CONNECT

Input → group engagement
RAG → peer/community data
Output → communities
Engine → collaboration/engagement

---

# YEAR 7 — UG2 YEAR 7

Exact blocks: Core Skills Practice, Paid Projects, Get a Job/Freelance, Career Exploration.

---

## 103. CORE SKILLS PRACTICE

Input:

- current gaps
- skill attempts
- performance

RAG:

- target-role requirements
- practice material

Output:

- targeted training

Engine:

- skill proficiency

---

## 104. PAID PROJECTS

Input:

- project preferences
- applications
- completion

RAG:

- project market
- requirements

Output:

- paid projects

Engine:

- work experience

---

## 105. GET A JOB/FREELANCE

Input:

- job/freelance intent
- profile
- preferences

RAG:

- opportunities
- eligibility
- market

Output:

- jobs/freelance options
- application flow

Engine:

- applications
- outcomes
- experience

---

## 106. CAREER EXPLORATION

Input:

- renewed exploration

RAG:

- career world

Output:

- alternatives

Engine:

- destination confidence / drift

---

# YEAR 8 — UG3 YEAR 8

Exact blocks: Living Resume & SelfGraph Update, Freelance Projects, Careers Exploration, Job Roles Exploration, Internships Exploration, Jobs Exploration, Hackathons & Competitions Enrolment, Paid Projects, Living Resume & SelfGraph Update.

---

## 107. LIVING RESUME & SELF GRAPH UPDATE

Input:

- all current module outputs
- credentials
- skills
- projects
- work
- mentorship
- jobs
- community
- reflections

RAG/AI:

- progress aggregation
- skill analysis
- gap analysis
- route alignment

Output:

- updated resume
- profile
- gaps
- recommendations

---

## 108. FREELANCE PROJECTS

Input:

- freelance preference
- project selection
- completion

RAG:

- project opportunities
- requirements

Output:

- projects

Engine:

- experience
- portfolio

---

## 109. CAREERS EXPLORATION

Input:

- career interactions
- saved/rejected careers

RAG:

- career graph

Output:

- alternatives

Engine:

- interest evolution

---

## 110. JOB ROLES EXPLORATION

Input:

- target roles
- comparisons

RAG:

- role requirements
- current job data

Output:

- role comparisons
- readiness context

Engine:

- target-role narrowing

---

## 111. INTERNSHIPS EXPLORATION

Input:

- internship preferences
- profile
- location
- domain

RAG:

- internships
- eligibility
- deadlines
- employer requirements

Output:

- internship matches

Engine:

- internship preference
- applications
- outcomes

---

## 112. JOBS EXPLORATION

Input:

- job search
- target role
- constraints

RAG:

- live job market

Output:

- job opportunities

Engine:

- job interaction/application/readiness data

---

## 113. HACKATHONS & COMPETITIONS ENROLMENT

Input:

- event selection
- registration

RAG:

- events
- eligibility
- dates

Output:

- available events

Engine:

- enrolment/participation

---

## 114. PAID PROJECTS

Input:

- project selection
- performance

RAG:

- project opportunities

Output:

- paid project

Engine:

- experience evidence

---

## 115. LIVING RESUME & SELF GRAPH UPDATE

Second occurrence in the same year means the profile can be updated again after new experience.

Input:

- all newly completed activities

Output:

- updated employability/profile state

---

# YEAR 9 — UG4 YEAR 9

Exact blocks: Curiosity Compass, Advanced Specialization Courses, Core Skills Practice, Community Connect, User Selections → Destination Green Dot.

---

## 116. CURIOSITY COMPASS

Input:

- accumulated behavioural/identity data
- current role preference
- current direction

RAG:

- current role world
- destination mappings

Output:

- final confidence/refit

Engine:

- final profile state

---

## 117. ADVANCED SPECIALIZATION COURSES

Input:

- target role
- remaining gaps

RAG:

- advanced content
- specialist requirements

Output:

- final specialization learning

Engine:

- specialization completion
- readiness

---

## 118. CORE SKILLS PRACTICE

Input:

- remaining skill gaps
- practice performance

RAG:

- target-role skill model

Output:

- targeted final practice

Engine:

- skill readiness

---

## 119. COMMUNITY CONNECT

Input:

- network preferences
- communities
- professional interactions

RAG:

- community/mentor ecosystem

Output:

- network access

Engine:

- professional network state

---

## 120. USER SELECTIONS → DESTINATION GREEN DOT

### User input

- sector
- sub-sector
- industry
- domain
- pathway
- career
- role
- education
- degree
- branch
- specialization
- institution
- selected route
- final destination

### RAG input

- destination definition
- role requirements
- education requirements
- skill requirements
- eligibility
- experience requirements
- market state

### CareerMap output

- destination status
- journey completion
- destination visualization

### Engine output

A persistent destination state.

---

# PART VIII — PERSISTENT MARKET / GUIDANCE LAYERS

---

# 121. LIVE TRAFFIC / ROAD CONDITIONS

## User inputs

- current destination
- current route
- current geography
- technologies/domains of interest
- route engagement

## RAG inputs

- real-time demand
- market movement
- technology trend
- hiring trends
- disruptions
- opportunity availability

## User output

- route conditions
- emerging opportunities
- warnings
- changing-market notifications

## Engine output

- market-sensitive route update
- reroute signal
- opportunity timing signal

---

# 122. SALARY HEAT / HIRING PULSE / AUTOMATION RISK

## Salary Heat

### Inputs

- role
- geography
- industry
- experience
- education
- domain

### RAG

- salary datasets
- role-market data
- location data

### Output

- salary comparison
- location comparison
- role comparison

### Engine

- compensation preference
- market-value signal

---

## Hiring Pulse

### Inputs

- selected role
- selected geography
- target industry

### RAG

- active vacancies
- demand growth
- employer concentration
- current hiring intensity

### Output

- hiring pulse
- demand trends
- opportunity concentration

### Engine

- opportunity-demand signal

---

## Automation Risk

### Inputs

- role
- career path
- skills

### RAG

- AI/automation information
- task exposure
- emerging technologies

### Output

- risk/impact information
- resilience-related information

### Engine

- recommendation signal around future skills

---

# 123. VOICE-GUIDED COPILOT

## User input

- question
- command
- "what next?"
- "compare"
- "show"
- "why?"
- "where?"
- "am I ready?"
- "reroute"

## RAG input

- current journey
- roadmap
- progress
- gaps
- current opportunity set
- market
- history

## User output

- conversational response
- navigation
- recommendation
- explanation
- reminder
- comparison

## Engine output

- query intent
- chosen action
- new preference/decision if relevant
- next-step interaction

The PDF explicitly describes this as a GPS/Cortana-like layer.

---

# PART IX — ALWAYS-AVAILABLE RE-EXPLORATION

The PDF includes repeated exploration nodes outside the core year sequence.

These are not independent journeys. They are **re-entry points into the underlying CareerMap state machine**.

---

# 124. CAREER EXPLORATION

Input:

- search
- exploration
- interaction
- preference

RAG:

- career graph

Output:

- career options

Writeback:

- exploration/affinity

---

# 125. COLLEGE EXPLORATION

Input:

- institution criteria
- searches
- comparisons

RAG:

- institution database

Output:

- colleges

Writeback:

- shortlist/preferences

---

# 126. MENTORSHIP & COACHING

Input:

- mentor need
- expertise preference
- session requests

RAG:

- mentor ecosystem

Output:

- mentor match

Writeback:

- relationship
- sessions
- feedback

---

# 127. INTERNSHIPS EXPLORATION

Input:

- internship criteria

RAG:

- internship market

Output:

- internship matches

Writeback:

- opportunity state

---

# 128. MENTORSHIP & COACHING

Same reusable interface, re-entered from another point in the journey.

---

# 129. BASIC LEARNING ABOUT EXPLORED OPTIONS

Input:

- selected thing

RAG:

- contextual learning

Output:

- basic understanding

Writeback:

- knowledge/content completion

---

# 130. EXAM EXPLORATION

Input:

- exam query/search

RAG:

- exam database

Output:

- exam information

Writeback:

- exam preference

---

# 131. INDUSTRIES EXPLORATION

Input:

- industry exploration

RAG:

- industry graph

Output:

- industry choices

Writeback:

- industry affinity

---

# 132. JOB ROLES EXPLORATION

Input:

- role exploration

RAG:

- role graph

Output:

- role information

Writeback:

- role preference

---

# 133. INDUSTRY SELECTION

Input:

- selected industry

RAG:

- industry relationships

Output:

- confirmed industry

Writeback:

- industry state

---

# 134. APPLICATION CHALLENGES — EXPLORATIONS + LEARNING

Input:

- challenge participation
- application interaction
- performance

RAG:

- challenge set
- domain/role mapping
- difficulty

Output:

- application challenge
- feedback

Writeback:

- applied-skill evidence
- completion

---

# 135. BRANCH EXPLORATION

Input:

- exploration

RAG:

- branch graph

Output:

- options

Writeback:

- affinity

---

# 136. SECTORS EXPLORATION

Input:

- sector exploration

RAG:

- sector graph

Output:

- sector options

Writeback:

- sector affinity

---

# 137. CAREERS EXPLORATION

Input:

- career exploration

RAG:

- career world

Output:

- career recommendations

Writeback:

- career affinity

---

# 138. SECTOR SELECTION

Input:

- selection

RAG:

- sector relationship + eligibility/context

Output:

- selected sector

Writeback:

- selected state

---

# 139. LIVING RESUME & SELF GRAPH UPDATE

Input:
Everything that has happened across modules.

The PDF explicitly includes:

- Curiosity Compass selections
- AI Roadmaps data
- Learning Library choices/progress
- Project Playground
- mentor preferences/sessions
- job/internship preferences and completions
- moodboards/journals
- Career Coach/Therapist guidance.

Output:

- updated Living Resume
- progress analysis
- gaps
- re-routing
- improvement recommendations
- new opportunities
- danger zones.

The PDF explicitly lists these outputs.

---

# 140. SUBJECT EXPLORATION

Input:

- subject search
- comparison
- preference

RAG:

- subject graph

Output:

- subjects

Writeback:

- subject interest

---

# 141. DOMAINS EXPLORATION

Input:

- domain exploration

RAG:

- domain graph

Output:

- domain options

Writeback:

- domain affinity

---

# 142. DOMAINS EXPLORATION — SECOND APPEARANCE

Same interface, but potentially operating on an updated user state.

The important architectural property is:

```text
same block
+
new user state
+
new RAG state
=
new output
```

The block does not need to be a one-time action.

---

# 143. DOMAIN SELECTION

Input:

- domain candidate set
- user choice

RAG:

- domain → role
- domain → skill
- domain → industry
- domain → career-path relationships

Output:

- selected domain

Writeback:

- domain state
- destination/path implications

---

# PART X — THE LIVING RESUME / SELFGRAPH DATA HUB

This deserves separate treatment because it is not merely another block.

The PDF's detailed module architecture makes it a major **aggregation layer**.

The Living Resume receives data from:

```text
Curiosity Compass
AI Roadmaps
Learning Library
Project Playground
Mentor Matchmaking
Job & Internship Explorer
Moodboard
Journal
Career Coach
Career Therapist
Peer Circles
```

The PDF explicitly enumerates these feeds.

## Inputs

### Identity

- interests
- aspirations
- preferences

### Education

- board
- subjects
- stream
- branch
- degree
- institution

### Learning

- content
- courses
- completion
- proficiency

### Skills

- SkillStacker qualifications
- ongoing skills
- validated skills

### Projects

- selected
- ongoing
- completed
- project domains
- roles
- outcomes

### Mentorship

- mentor selections
- expertise
- sessions
- feedback

### Jobs

- saved
- applied
- interviewed
- accepted/rejected
- experience

### Community

- circles
- engagement
- collaboration

### Emotional

- mood
- journal
- reflection
- therapist observations

## Outputs

The PDF specifically identifies:

- progress graphs
- improvement suggestions
- rerouting suggestions
- timeline adjustments
- unexplored mentor/project/internship/job/peer/content suggestions
- danger-zone highlighting.

Operationally, this means the Living Resume/SelfGraph becomes the platform's longitudinal representation of:

```text
WHO THE USER IS
+
WHAT THE USER HAS DONE
+
WHAT THE USER CAN DO
+
WHAT THE USER WANTS
+
WHAT THE USER IS BECOMING
+
HOW CLOSE THEY ARE TO A GOAL
```

---

# PART XI — CROSS-MODULE DATA FEEDS

The PDF later defines exactly how these systems interact.

---

# AI ROADMAPS → CAREERMAP

The PDF specifies that AI Roadmaps outputs:

- domain recommendations
- job-role recommendations
- detailed step-by-step roadmaps
- courses/articles/videos/audio/documents/links for steps
- progress mapping.

Therefore CareerMap consumes:

- roadmap
- current stage
- current step
- completed step
- remaining step
- gap
- suggested resource
- suggested next action

---

# LEARNING LIBRARY → CAREERMAP

The PDF specifies:

- personalized content recommendations from exploration
- personalized content from AI Roadmaps
- global content search
- learning-progress mapping
- navigation into mentorship
- navigation into projects
- navigation into jobs
- Learning Library progress/completion feeding Living Resume/SelfGraph.

Therefore CareerMap consumes:

- content selected
- content consumed
- content completed
- learning progress
- topic preference
- resource effectiveness

---

# PROJECT PLAYGROUND → CAREERMAP

The PDF specifies:

- project recommendations
- project/problem search
- progress mapping
- mentor navigation
- Learning Library navigation
- therapist/coach navigation
- challenge/hackathon suggestions
- Living Resume portfolio updates.

CareerMap therefore consumes:

- project status
- skills exercised
- problems solved
- outcome
- completion
- portfolio value

---

# PEER CIRCLES → CAREERMAP

The PDF specifies that Peer Circles use:

- AI Roadmaps progress
- Learning Library progress
- mentor sessions
- jobs/internships
- Curiosity Compass preferences
- SkillStacker
- aspirations
- coach/therapist guidance
- SelfGraph
- project/problem discussions.

Therefore CareerMap receives:

- peer engagement
- domain interests
- collaborative work
- discussion signals
- peer support needs
- community-based opportunity signals

---

# JOB MATCHING & CAREER EXPLORER → CAREERMAP

The PDF specifies:

- personalized project recommendations
- job/internship filtering
- domain/role/path filtering
- global search
- cross-module suggestions
- journey tracking
- applications/tracking
- navigation to mentor, coach, content, moodboard and peer support.

CareerMap consumes:

- target roles
- opportunity fit
- application state
- experience
- employer requirements
- job readiness
- market opportunities

---

# AI CAREER THERAPIST → CAREERMAP

The PDF defines therapist input from essentially the entire ecosystem.

CareerMap therefore receives:

- emotional state
- support need
- intervention
- concern
- recommendation to pause
- recommendation to reroute
- recommendation to reconnect with mentor/community

---

# MOOD & REFLECTION JOURNAL → CAREERMAP

The PDF explicitly identifies inputs such as:

- daily mood
- emotional descriptors
- free-text reflections
- time spent
- usage frequency
- mood changes
- module engagement
- stress signals
- avoidance patterns
- confusion signals
- milestone checkpoints
- emotional tags
- exploration patterns
- SkillStacker progress
- Coach/Therapist observations
- SelfGraph progress
- Peer Circles
- Living Resume
- roadmap progress.

Outputs include:

- guided reflection prompts
- emotional trend visualizations
- insight reports
- support prompts
- calming exercises
- stress-management content
- motivational nudges
- badges
- community outputs
- career/job suggestions
- project suggestions
- roadmap adjustments.

So CareerMap receives:

```text
EMOTIONAL STATE
+
ENGAGEMENT STATE
+
STRESS STATE
+
MOTIVATION STATE
+
REFLECTION STATE
```

---

# PART XII — WHAT "RAG PIPELINE" MEANS ACROSS THE WHOLE FLOW

The PDF's RAG universe is not one dataset.

It is effectively a collection of interconnected world models.

## 1. Taxonomy layer

- education
- sector
- sub-sector
- industry
- domain
- sub-domain
- function
- career cluster
- pathway
- job role

## 2. Relationship layer

- parent-child
- prerequisite
- eligibility
- similarity
- transition
- dependency
- progression

## 3. Opportunity layer

- college
- university
- exam
- internship
- job
- freelance project
- paid project
- hackathon
- competition
- mentor
- community

## 4. Learning layer

- courses
- articles
- videos
- audio
- documents
- challenges
- skill content

## 5. Market layer

- hiring
- demand
- salary
- automation
- industry changes

## 6. Context layer

- geography
- location
- accessibility
- budget/constraint relevance
- institution context

## 7. Recommendation layer

- best-fit
- force-fit
- similar
- adjacent
- alternative
- next-best action

---

# PART XIII — WHAT CAREERMAP IS CONTINUOUSLY CALCULATING

Across **every block**, the same basic calculation keeps recurring.

### State 1 — Where the user is

```text
Current Education
Current Career Position
Current Skill State
Current Experience
Current Preferences
Current Emotional State
```

### State 2 — Where the user wants to go

```text
Target Sector
Target Industry
Target Domain
Target Career
Target Role
```

### State 3 — What the world contains

```text
Education Options
Career Options
Skills
Exams
Institutions
Projects
Mentors
Internships
Jobs
Market
```

### State 4 — What is possible

```text
Eligibility
Prerequisites
Gates
Constraints
Time
Cost
Availability
```

### State 5 — What has already happened

```text
Learning
Skills
Projects
Mentors
Community
Internships
Jobs
Achievements
Reflections
```

### State 6 — What is missing

```text
Knowledge Gap
Skill Gap
Experience Gap
Education Gap
Eligibility Gap
Portfolio Gap
Network Gap
Readiness Gap
```

### State 7 — What changes next

```text
Explore
Learn
Practice
Build
Connect
Apply
Complete
Re-route
```

This is why the same blocks recur across the nine years while their underlying content changes.

---

# PART XIV — THE COMPLETE DATA LIFECYCLE OF ONE BLOCK

Every meaningful CareerMap block can therefore be expanded into this deeper chain:

```text
1. USER STATE
   ↓
2. USER ACTION / INPUT
   ↓
3. CURRENT JOURNEY CONTEXT
   ↓
4. RAG WORLD DATA RETRIEVAL
   ↓
5. ELIGIBILITY / RELATIONSHIP FILTER
   ↓
6. PERSONALIZATION
   ↓
7. RECOMMENDATION / INFORMATION / TASK
   ↓
8. USER INTERACTION
   ↓
9. USER RESULT / BEHAVIOUR
   ↓
10. PROGRESS / COMPLETION CALCULATION
   ↓
11. SKILL / INTEREST / PREFERENCE / DECISION UPDATE
   ↓
12. LIVING RESUME UPDATE
   ↓
13. SELFGRAPH UPDATE
   ↓
14. GAP DETECTION
   ↓
15. REROUTE / TIMELINE / NEXT-ACTION CALCULATION
   ↓
16. NEXT CAREERMAP BLOCK
```

The PDF explicitly describes automated progress analysis, gap detection, AI insights, real-time progress and sending Roadmap outputs into other modules.

---

# PART XV — THE DIFFERENCE BETWEEN RAW INPUT AND DERIVED INPUT

This distinction is essential.

## Raw user data

Things the user directly gives:

- "I like this."
- "I selected this."
- "I completed this."
- "I don't want this."
- answer to an assessment
- application
- project submission
- journal entry

## Observed user data

Things inferred from behaviour:

- repeated interest
- hesitation
- abandonment
- excessive time
- recurring searches
- repeated exploration
- return behaviour
- completion patterns

The PDF explicitly includes behaviour such as time spent, frequency, module engagement, stress signals and avoidance patterns.

## Derived user data

Things the engine calculates:

- interest affinity
- domain affinity
- career confidence
- skill proficiency
- readiness
- route confidence
- decision alignment
- gap
- timeline state

## World data

Things the RAG pipeline knows:

- role requirements
- exam eligibility
- college fees
- available internships
- current jobs
- market demand
- salary
- skill requirements
- pathway relationships

## Derived world-to-user data

What happens when the two are joined:

> **"Given this user's state and the world's structure, this option is relevant."**

---

# PART XVI — THE FINAL CAREERMAP STATE OBJECT

At any moment, the system needs a unified representation roughly of this logical shape:

```text
USER
│
├── Identity
│   ├── demographics
│   ├── education
│   ├── geography
│   └── constraints
│
├── Curiosity Compass
│   ├── interests
│   ├── aptitude
│   ├── values
│   ├── personality
│   └── behavioural signals
│
├── Career State
│   ├── sectors
│   ├── industries
│   ├── domains
│   ├── pathways
│   ├── careers
│   └── roles
│
├── Education State
│   ├── board
│   ├── stream
│   ├── subjects
│   ├── branch
│   ├── degree
│   ├── specialization
│   ├── university
│   └── college
│
├── Skill State
│   ├── current skills
│   ├── target skills
│   ├── completed skills
│   └── gaps
│
├── Learning State
│   ├── resources
│   ├── courses
│   ├── completion
│   └── learning preferences
│
├── Experience State
│   ├── projects
│   ├── freelance
│   ├── hackathons
│   ├── internships
│   └── jobs
│
├── Network State
│   ├── mentors
│   ├── peers
│   └── communities
│
├── Emotional State
│   ├── mood
│   ├── reflections
│   ├── stress
│   └── motivation
│
├── Route State
│   ├── current route
│   ├── alternate routes
│   ├── gates
│   ├── milestones
│   └── reroutes
│
├── Opportunity State
│   ├── colleges
│   ├── internships
│   ├── projects
│   └── jobs
│
├── Market State
│   ├── salary
│   ├── hiring
│   ├── demand
│   └── automation
│
└── Destination State
    ├── target
    ├── readiness
    ├── completion
    └── next-stage possibilities
```

---

# PART XVII — THE ENTIRE PDF AS ONE DATA FLOW

Putting **every level together**:

```text
                         ┌──────────────────────┐
                         │   USER ENTERS        │
                         │      CAREERMAP       │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │ CAREERMAP HIERARCHY  │
                         │       DISPLAY        │
                         └──────────┬───────────┘
                                    │
                  ┌─────────────────┴─────────────────┐
                  │                                   │
                  ▼                                   ▼
       ┌─────────────────────┐             ┌─────────────────────┐
       │ EDUCATION UNIVERSE  │             │ RAG CAREER UNIVERSE │
       │                     │             │                     │
       │ Boards              │             │ Sectors             │
       │ Streams             │             │ Sub-Sectors         │
       │ Branches            │             │ Industry Families   │
       │ Subjects            │             │ Industry Sub-types  │
       │ Exams               │             │ Domains             │
       │ Colleges            │             │ Sub-Domains         │
       │ Other Parameters    │             │ Functions            │
       └──────────┬──────────┘             │ Career Clusters     │
                  │                        │ Career Pathways     │
                  ▼                        │ Job Roles           │
       ┌─────────────────────┐             └──────────┬──────────┘
       │ CURIOSITY COMPASS   │                        │
       │ CONCLUSIONS         │                        │
       └──────────┬──────────┘                        │
                  ▼                                   │
              BLUE DOT                                │
                  │                                   │
                  └──────────────┬────────────────────┘
                                 ▼
                         ┌──────────────────┐
                         │    PATH FINDER   │
                         │ MULTIPLE ROUTES  │
                         └────────┬─────────┘
                                  │
                  ┌───────────────┼────────────────┐
                  │               │                │
                  ▼               ▼                ▼
             EDUCATE          NAVIGATE          SUPPORT
                  │               │                │
                  ▼               ▼                ▼
          Year-specific      Roads / Gates    Therapist
          blocks             Landmarks         Copilot
                  │           POIs              │
                  │               │              │
                  └───────────────┼──────────────┘
                                  ▼
                        ACTION / PROGRESS DATA
                                  │
                                  ▼
                    ┌─────────────────────────┐
                    │ LIVING RESUME +         │
                    │ SELF GRAPH              │
                    └────────────┬────────────┘
                                 │
                      ┌──────────┼──────────┐
                      ▼          ▼          ▼
                   GAPS       PROGRESS    SIGNALS
                      │          │          │
                      └──────────┼──────────┘
                                 ▼
                      RECOMMENDATION ENGINE
                                 │
               ┌─────────────────┼─────────────────┐
               ▼                 ▼                 ▼
            NEXT STEP         REROUTE           NEW GAP
               │                 │                 │
               └─────────────────┼─────────────────┘
                                 ▼
                          NEXT YEAR/BLOCK
                                 │
                               ...
                                 │
                                 ▼
                        USER SELECTIONS
                                 │
                                 ▼
                         GREEN DESTINATION
```

That is the complete expanded operational interpretation of the PDF's flow: **the blocks are not isolated feature cards; they are stateful interfaces between the user's evolving state and the RAG/world model, with their outputs continuously feeding the next block and the longitudinal profile.** The PDF explicitly supports this cross-module feedback architecture through its Roadmaps, Learning Library, Living Resume, SelfGraph, Peer Circles, Job Matching, Therapist and Journal data flows.

**One source-boundary note:** the PDF explicitly specifies the block names and many cross-module input/output relationships, but it does **not** literally define a database schema or every individual API field for each block. The field-level expansions above are the detailed operational decomposition of those source blocks, not claims that the PDF itself printed a complete API schema.

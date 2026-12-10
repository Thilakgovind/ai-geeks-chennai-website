// Source links identify the speaker lineup; event photography is intentionally only used when matched to a session.
export type CommunitySession = { topic?: string; speakers: string[]; photo?: string; photoAlt?: string };
export type CommunitySpeakerEvent = { eventId: number; source: string; sessions: CommunitySession[] };

export const communitySpeakerEvents: CommunitySpeakerEvent[] = [
  {
    "eventId": 1,
    "source": "https://www.linkedin.com/posts/ai-geeks-chennai_a-memorable-ai-geeks-december-meet-up-activity-7274300968861601793-RjsY",
    "sessions": [
      {
        "topic": "AI for Everyone",
        "speakers": [
          "D. Meenakshi Sundaram"
        ]
      },
      {
        "topic": "Biological Blueprint of AI",
        "speakers": [
          "Pryadarshne Dharmaraj"
        ]
      },
      {
        "topic": "Document Retrieval Using Vision Models",
        "speakers": [
          "Samvardhan V G"
        ]
      }
    ]
  },
  {
    "eventId": 2,
    "source": "https://www.linkedin.com/posts/amalfrancisolakengil_ai-workshop-innovation-activity-7284263065838071808-xbQm",
    "sessions": [
      {
        "topic": "How businesses use AI",
        "speakers": ["Crystal Darling"]
      },
      {
        "topic": "Train Your First Model",
        "speakers": ["Mukundan Gopalachary", "Shreya Suresh"]
      }
    ]
  },
  {
    "eventId": 3,
    "source": "https://www.linkedin.com/posts/geekcoders_what-an-inspiring-morning-at-synergech-chennai-activity-7322848982873837568-14wO",
    "sessions": [
      {
        "topic": "Agentic AI and Microsoft Copilot Studio demo",
        "speakers": [
          "D. Meenakshi Sundaram"
        ]
      },
      {
        "topic": "Overview of LLMs and AGI",
        "speakers": [
          "Amal Francis",
          "Mukundan Gopalachary"
        ]
      },
      {
        "topic": "Practical RAG and CAG use cases",
        "speakers": [
          "Adarsh Velmurugan"
        ]
      },
      {
        "topic": "Panel: Skill Shift or Skill Uplift in the Age of AI?",
        "speakers": [
          "Srini Damodaran",
          "Muruganandan Kandasamy",
          "Gopinath Rajagopal"
        ]
      }
    ]
  },
  {
    "eventId": 4,
    "source": "https://www.linkedin.com/posts/yuniq-yq_aigeekschennai-promptengineering-vlm-activity-7342465352234094594-i5Xw",
    "sessions": [
      {
        "topic": "Prompt engineering",
        "speakers": [
          "Hariharan Padmanaban"
        ]
      },
      {
        "topic": "Vision-language models",
        "speakers": [
          "Samvardhan V G"
        ]
      },
      {
        "topic": "Model Context Protocol: Connecting AI to Live Data Sources",
        "speakers": [
          "Rajesh Kumar"
        ]
      }
    ]
  },
  {
    "eventId": 5,
    "source": "https://in.linkedin.com/in/raziya-sulthana-52ba36339",
    "sessions": [
      {
        "topic": "Introduction to generative AI and agent frameworks",
        "speakers": [
          "Crystal Darling"
        ]
      },
      {
        "topic": "Agentic RAG use cases",
        "speakers": [
          "Taradepan R"
        ]
      },
      {
        "topic": "Building multi-agent solutions with LangGraph",
        "speakers": [
          "Keerthivasan S"
        ]
      },
      {
        "topic": "Contextual memory",
        "speakers": [
          "Vishvam S"
        ]
      }
    ]
  },
  {
    "eventId": 6,
    "source": "https://www.linkedin.com/posts/srirams-india_had-a-productive-weekend-at-the-ibm-chennai-ugcPost-7383071850291056640-H_Vp",
    "sessions": [
      {
        "topic": "iOS development with Cursor IDE",
        "speakers": [
          "Kanagasabapathy Rajkumar"
        ]
      },
      {
        "topic": "Building agents with LangChain and LangGraph",
        "speakers": [
          "Madhavan Kidambi Varadan"
        ]
      },
      {
        "topic": "Computer vision, CNNs and transfer learning",
        "speakers": [
          "Vallab Chandrasekaran"
        ]
      },
      {
        "topic": "Securing agentic systems",
        "speakers": [
          "Pragadeesh Thamizh Amudhan"
        ]
      }
    ]
  },
  {
    "eventId": 8,
    "source": "https://www.linkedin.com/posts/ai-geeks-chennai_aigeeks-aicommunity-langchain-activity-7432084896128512000-NXKF",
    "sessions": [
      {
        "topic": "LangChain, LangGraph and Langfuse",
        "speakers": [
          "Aakash Dhakshnamoorthy",
          "Crystal Darling"
        ]
      },
      {
        "topic": "AI agents: live demo and coding",
        "speakers": [
          "Jai Gayatiri Ramkumar",
          "Jothika Ravichandran"
        ]
      },
      {
        "topic": "Cognitive Supply Network: Multi-Agent AI Systems in Action",
        "speakers": [
          "Vivek Baskaran",
          "Shathis Kannan V"
        ]
      }
    ]
  },
  {
    "eventId": 9,
    "source": "https://www.linkedin.com/posts/women-in-product-marketing_wipm-x-ai-geeks-chennai-activity-7469722649313583104-kuFx",
    "sessions": [
      {
        "topic": "Dawn of AI-Driven Software",
        "speakers": [
          "Crystal Darling"
        ]
      },
      {
        "topic": "From Feature to Story: Product Marketing for AI",
        "speakers": [
          "Kaviyakavi Baskaran",
          "Sareeka Achuthan Geetha",
          "Sathi B. (moderator)"
        ]
      },
      {
        "topic": "AI-Driven Software Engineering",
        "speakers": [
          "Rajesh Kumar Sampath",
          "Ashwin Radhakrishnan"
        ]
      },
      {
        "topic": "Leadership panel and vote of thanks",
        "speakers": ["Sathya Shanmugam", "Mohammed Hussain"]
      }
    ]
  },
  {
    "eventId": 10,
    "source": "https://gdg.community.dev/events/details/google-gdg-chennai-presents-devfest-roadshow-7-agentic-ai-at-enterprise-level/",
    "sessions": [
      {
        "topic": "Building Enterprise AI Agents with CrewAI, LangChain and AutoGen",
        "speakers": [
          "Crystal Darling"
        ]
      },
      {
        "topic": "AI-Powered Kubernetes Incident Investigator",
        "speakers": [
          "Vasanth Kumar Thulasidass"
        ]
      },
      {
        "topic": "Guardrails for Agentic AI",
        "speakers": [
          "Sowbarnigaa Shanmugavadivel"
        ]
      }
    ]
  },
  {
    "eventId": 11,
    "source": "https://in.linkedin.com/in/hari-nikesh-r-930bb723a",
    "sessions": [
      {
        "topic": "Open Source in the Age of AI: From Code Generation to Real-World Impact",
        "speakers": [
          "Hari Nikesh R"
        ]
      }
    ]
  },
  {
    "eventId": 13,
    "source": "https://in.linkedin.com/company/digitaldreamersden",
    "sessions": [
      {
        "topic": "How Much Context Does an AI Agent Really Need?",
        "speakers": [
          "Muthukumaran Navaneethakrishnan",
          "Shaama M"
        ],
        "photo": "/community-assets/gallery/13/02-context-talk.jpeg",
        "photoAlt": "Photo from the session with Muthukumaran Navaneethakrishnan and Shaama M"
      },
      {
        "topic": "Responsible AI in Action",
        "speakers": [
          "Crystal Darling"
        ],
        "photo": "/community-assets/gallery/13/03-responsible-ai-talk.jpeg",
        "photoAlt": "Photo from the session with Crystal Darling"
      },
      {
        "topic": "Open Robotics: Build Your Own Robot",
        "speakers": [
          "Tazim Sheriff R."
        ],
        "photo": "/community-assets/gallery/13/04-robotics-talk.jpeg",
        "photoAlt": "Photo from the session with Tazim Sheriff R."
      },
      {
        "topic": "Your Next React Performance Engineer Is an AI Agent",
        "speakers": [
          "Navin Balaji"
        ],
        "photo": "/community-assets/gallery/13/06-react-demo.jpeg",
        "photoAlt": "React performance demo screen during Navin Balaji’s session"
      },
      {
        "topic": "How Does Caching Work in AI?",
        "speakers": [
          "Vennila G."
        ],
        "photo": "/community-assets/gallery/13/08-caching-talk.jpeg",
        "photoAlt": "Caching talk slide during Vennila G.’s session"
      }
    ]
  }
];
export const communitySpeakersForEvent = (eventId: number) =>
  communitySpeakerEvents.find(event => event.eventId === eventId);


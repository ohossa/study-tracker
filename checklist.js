const EXAMS = [
  {
    "id": "uro-1",
    "name": "Urogenital 1",
    "book": 2,
    "scope": "Genital system",
    "color": "#a387f0",
    "sections": [
      {
        "name": "Anatomy & Embryology",
        "entries": [
          {
            "number": "39",
            "title": "Pelvis, pelvic floor muscles, vessels & nerves",
            "subject": "Anatomy",
            "page": 1
          },
          {
            "number": "40",
            "title": "Perineum & ischiorectal fossa",
            "subject": "Anatomy",
            "page": 1
          },
          {
            "number": "45",
            "title": "Male external genital organs",
            "subject": "Anatomy",
            "page": 1
          },
          {
            "number": "46",
            "title": "Male internal genital organs",
            "subject": "Anatomy",
            "page": 1
          },
          {
            "number": "55",
            "title": "Female external genital organs",
            "subject": "Anatomy",
            "page": 1
          },
          {
            "number": "56",
            "title": "Ovary & uterine tubes",
            "subject": "Anatomy",
            "page": 1
          },
          {
            "number": "59",
            "title": "Uterus & Vagina 1",
            "subject": "Anatomy",
            "page": 1
          },
          {
            "number": "60",
            "title": "Uterus & Vagina 2",
            "subject": "Anatomy",
            "page": 1
          },
          {
            "number": "63",
            "title": "Development of male genital system (Embryology 1)",
            "subject": "Anatomy",
            "page": 1
          },
          {
            "number": "64",
            "title": "Development of female genital system (Embryology 2)",
            "subject": "Anatomy",
            "page": 1
          }
        ]
      },
      {
        "name": "Histology",
        "entries": [
          {
            "number": "48",
            "title": "Testis",
            "subject": "Histology",
            "page": 1
          },
          {
            "number": "49",
            "title": "Male genital ducts & accessory glands",
            "subject": "Histology",
            "page": 1
          },
          {
            "number": "54",
            "title": "Ovary",
            "subject": "Histology",
            "page": 1
          },
          {
            "number": "57",
            "title": "Body of Uterus, Cervix & Vagina",
            "subject": "Histology",
            "page": 1
          },
          {
            "number": "58",
            "title": "Placenta & Mammary Glands",
            "subject": "Histology",
            "page": 1
          }
        ]
      },
      {
        "name": "Physiology",
        "entries": [
          {
            "number": "43",
            "title": "Function of male reproductive system 1",
            "subject": "Physiology",
            "page": 1
          },
          {
            "number": "44",
            "title": "Function of male reproductive system 2",
            "subject": "Physiology",
            "page": 1
          },
          {
            "number": "61",
            "title": "Ovarian & uterine cycle & hormonal control 1",
            "subject": "Physiology",
            "page": 1
          },
          {
            "number": "62",
            "title": "Ovarian & uterine cycle & hormonal control 2",
            "subject": "Physiology",
            "page": 1
          },
          {
            "number": "67",
            "title": "Endocrine functions of ovary, puberty & menopause",
            "subject": "Physiology",
            "page": 1
          },
          {
            "number": "71",
            "title": "Gestation",
            "subject": "Physiology",
            "page": 1
          },
          {
            "number": "72",
            "title": "Parturition & lactation",
            "subject": "Physiology",
            "page": 1
          }
        ]
      },
      {
        "name": "Pathology",
        "entries": [
          {
            "number": "50",
            "title": "Diseases of scrotal sac, testis & penis",
            "subject": "Pathology",
            "page": 2
          },
          {
            "number": "51",
            "title": "Diseases of prostate & urethra",
            "subject": "Pathology",
            "page": 2
          },
          {
            "number": "65",
            "title": "Diseases of Vulva & Vagina",
            "subject": "Pathology",
            "page": 2
          },
          {
            "number": "66",
            "title": "Diseases of Cervix",
            "subject": "Pathology",
            "page": 2
          },
          {
            "number": "68",
            "title": "Diseases of Body of Uterus 1",
            "subject": "Pathology",
            "page": 2
          },
          {
            "number": "73",
            "title": "Diseases of Body of Uterus 2",
            "subject": "Pathology",
            "page": 2
          },
          {
            "number": "74",
            "title": "Diseases of Pregnancy",
            "subject": "Pathology",
            "page": 2
          },
          {
            "number": "79",
            "title": "Diseases of Fallopian Tubes & Ovaries",
            "subject": "Pathology",
            "page": 2
          },
          {
            "number": "80",
            "title": "Diseases of the breast 1",
            "subject": "Pathology",
            "page": 2
          },
          {
            "number": "83",
            "title": "Diseases of the breast 2",
            "subject": "Pathology",
            "page": 2
          }
        ]
      },
      {
        "name": "Pharmacology",
        "entries": [
          {
            "number": "52",
            "title": "Drug therapy of prostatic diseases",
            "subject": "Pharmacology",
            "page": 2
          },
          {
            "number": "53",
            "title": "Erectile dysfunction",
            "subject": "Pharmacology",
            "page": 2
          },
          {
            "number": "76",
            "title": "Sexually transmitted diseases",
            "subject": "Pharmacology",
            "page": 2
          },
          {
            "number": "81",
            "title": "Female Fertility",
            "subject": "Pharmacology",
            "page": 2
          },
          {
            "number": "82",
            "title": "Contraception",
            "subject": "Pharmacology",
            "page": 2
          }
        ]
      },
      {
        "name": "Microbiology & Parasitology",
        "entries": [
          {
            "number": "69",
            "title": "Genital infection 1",
            "subject": "Microbiology",
            "page": 2
          },
          {
            "number": "70",
            "title": "Genital infection 2",
            "subject": "Microbiology",
            "page": 2
          },
          {
            "number": "75",
            "title": "Trichomoniasis (Parasitology)",
            "subject": "Parasitology",
            "page": 2
          },
          {
            "number": "77",
            "title": "Congenital infection 1",
            "subject": "Microbiology",
            "page": 2
          },
          {
            "number": "78",
            "title": "Congenital infection 2",
            "subject": "Microbiology",
            "page": 2
          }
        ]
      },
      {
        "name": "Clinical",
        "entries": [
          {
            "number": "C4",
            "title": "Genital tract infection",
            "subject": "Clinical"
          },
          {
            "number": "C3",
            "title": "Renal radiology",
            "subject": "Clinical",
            "progressPaper": "uro-2"
          },
          {
            "number": "C1",
            "title": "Renal history and examination",
            "subject": "Clinical",
            "progressPaper": "uro-2"
          }
        ]
      }
    ],
    "sessions": [
      [
        "2026-12-30T09:00:00+02:00",
        "2026-12-30T10:25:00+02:00"
      ],
      [
        "2026-12-30T10:40:00+02:00",
        "2026-12-30T12:05:00+02:00"
      ]
    ],
    "scopeNote": "Paper 1 covers Study Guide Part 2, confirmed by the module coordinator. For lectures 43–44, use the 2026–27 male reproductive physiology update."
  },
  {
    "id": "uro-2",
    "name": "Urogenital 2",
    "book": 1,
    "scope": "Urinary system",
    "color": "#69c9b9",
    "sections": [
      {
        "name": "Anatomy & Embryology",
        "entries": [
          {
            "number": "1",
            "title": "Anatomy of kidney",
            "subject": "Anatomy",
            "page": 3
          },
          {
            "number": "2",
            "title": "Anatomy of the ureter",
            "subject": "Anatomy",
            "page": 3
          },
          {
            "number": "21",
            "title": "Anatomy of urinary bladder & urethra",
            "subject": "Anatomy",
            "page": 3
          },
          {
            "number": "24",
            "title": "Development of the urinary system 1",
            "subject": "Anatomy",
            "page": 3
          },
          {
            "number": "25",
            "title": "Development of the urinary system 2",
            "subject": "Anatomy",
            "page": 3
          }
        ]
      },
      {
        "name": "Histology",
        "entries": [
          {
            "number": "3",
            "title": "Renal corpuscles & blood renal barrier",
            "subject": "Histology",
            "page": 3
          },
          {
            "number": "9",
            "title": "Juxtaglomerular apparatus & urinary passages",
            "subject": "Histology",
            "page": 3
          },
          {
            "number": "10",
            "title": "Renal tubules & interstitium",
            "subject": "Histology",
            "page": 3
          }
        ]
      },
      {
        "name": "Biochemistry",
        "entries": [
          {
            "number": "4",
            "title": "Renal metabolism",
            "subject": "Biochemistry",
            "page": 3
          },
          {
            "number": "7",
            "title": "Amino acid metabolism 1",
            "subject": "Biochemistry",
            "page": 3
          },
          {
            "number": "8",
            "title": "Amino acid metabolism 2",
            "subject": "Biochemistry",
            "page": 3
          },
          {
            "number": "17",
            "title": "Inherited renal diseases",
            "subject": "Biochemistry",
            "page": 3
          },
          {
            "number": "18",
            "title": "Steroid hormone synthesis",
            "subject": "Biochemistry",
            "page": 3
          }
        ]
      },
      {
        "name": "Physiology",
        "entries": [
          {
            "number": "5",
            "title": "Function of kidney & functional unit",
            "subject": "Physiology",
            "page": 3
          },
          {
            "number": "6",
            "title": "Renal blood flow & glomerular filtration 1",
            "subject": "Physiology",
            "page": 3
          },
          {
            "number": "11",
            "title": "Renal blood flow & glomerular filtration 2",
            "subject": "Physiology",
            "page": 3
          },
          {
            "number": "12",
            "title": "Renal plasma clearance",
            "subject": "Physiology",
            "page": 3
          },
          {
            "number": "13",
            "title": "Functions of proximal convoluted tubule 1",
            "subject": "Physiology",
            "page": 3
          },
          {
            "number": "14",
            "title": "Functions of proximal convoluted tubule 2",
            "subject": "Physiology",
            "page": 3
          },
          {
            "number": "15",
            "title": "Loop of Henle, DCT & collecting tubules",
            "subject": "Physiology",
            "page": 3
          },
          {
            "number": "16",
            "title": "Urine concentration",
            "subject": "Physiology",
            "page": 3
          },
          {
            "number": "19",
            "title": "Regulation of ECF osmolality, volume & electrolytes",
            "subject": "Physiology",
            "page": 3
          },
          {
            "number": "20",
            "title": "Acid-base balance",
            "subject": "Physiology",
            "page": 3
          },
          {
            "number": "26",
            "title": "Acid-base disturbance 1",
            "subject": "Physiology",
            "page": 3
          },
          {
            "number": "27",
            "title": "Acid-base disturbance 2",
            "subject": "Physiology",
            "page": 3
          },
          {
            "number": "30",
            "title": "Micturition reflex & disordered renal function",
            "subject": "Physiology",
            "page": 3
          }
        ]
      },
      {
        "name": "Pathology",
        "entries": [
          {
            "number": "22",
            "title": "Introduction to glomerulonephritis",
            "subject": "Pathology",
            "page": 4
          },
          {
            "number": "23",
            "title": "Nephritic Syndrome",
            "subject": "Pathology",
            "page": 4
          },
          {
            "number": "35",
            "title": "Nephrotic Syndrome 1",
            "subject": "Pathology",
            "page": 4
          },
          {
            "number": "36",
            "title": "Nephrotic Syndrome 2",
            "subject": "Pathology",
            "page": 4
          },
          {
            "number": "37",
            "title": "Tubulointerstitial diseases",
            "subject": "Pathology",
            "page": 4
          },
          {
            "number": "38",
            "title": "Vascular & obstructive renal diseases",
            "subject": "Pathology",
            "page": 4
          },
          {
            "number": "41",
            "title": "Renal tumors & renal failure",
            "subject": "Pathology",
            "page": 4
          },
          {
            "number": "42",
            "title": "Diseases of ureter & urinary bladder",
            "subject": "Pathology",
            "page": 4
          }
        ]
      },
      {
        "name": "Pharmacology",
        "entries": [
          {
            "number": "28",
            "title": "Electrolyte disturbances – Acid base imbalance 1",
            "subject": "Pharmacology",
            "page": 4
          },
          {
            "number": "29",
            "title": "Electrolyte disturbances – Acid base imbalance 2",
            "subject": "Pharmacology",
            "page": 4
          },
          {
            "number": "34",
            "title": "Urinary tract infections",
            "subject": "Pharmacology",
            "page": 4
          },
          {
            "number": "47",
            "title": "Drug therapy in chronic kidney diseases",
            "subject": "Pharmacology",
            "page": 4
          }
        ]
      },
      {
        "name": "Microbiology & Parasitology",
        "entries": [
          {
            "number": "31",
            "title": "Urinary tract infections 1",
            "subject": "Microbiology",
            "page": 4
          },
          {
            "number": "32",
            "title": "Urinary tract infections 2",
            "subject": "Microbiology",
            "page": 4
          },
          {
            "number": "33",
            "title": "Urinary Schistosomiasis (Parasitology)",
            "subject": "Parasitology",
            "page": 4
          }
        ]
      },
      {
        "name": "Clinical",
        "entries": [
          {
            "number": "C5",
            "title": "Acute kidney injury",
            "subject": "Clinical"
          },
          {
            "number": "C6",
            "title": "Chronic kidney disease",
            "subject": "Clinical"
          },
          {
            "number": "C2",
            "title": "Urinary tract infection",
            "subject": "Clinical"
          }
        ]
      }
    ],
    "sessions": [
      [
        "2027-01-04T09:00:00+02:00",
        "2027-01-04T10:00:00+02:00"
      ],
      [
        "2027-01-04T10:15:00+02:00",
        "2027-01-04T11:15:00+02:00"
      ]
    ],
    "scopeNote": "Paper 2 covers Study Guide Part 1, confirmed by the module coordinator."
  },
  {
    "id": "git-1",
    "name": "GIT 1",
    "book": 1,
    "scope": "Upper GIT & liver basics",
    "color": "#f0b17f",
    "sections": [
      {
        "name": "Anatomy & Embryology",
        "entries": [
          {
            "number": "3",
            "title": "Mouth, tongue & palate",
            "subject": "Anatomy",
            "page": 5
          },
          {
            "number": "7",
            "title": "Pharynx & esophagus",
            "subject": "Anatomy",
            "page": 5
          },
          {
            "number": "9",
            "title": "Salivary glands (Part 1)",
            "subject": "Anatomy",
            "page": 5
          },
          {
            "number": "10",
            "title": "Salivary glands (Part 2)",
            "subject": "Anatomy",
            "page": 5
          },
          {
            "number": "17",
            "title": "Embryology of mouth, palate, tongue & salivary glands",
            "subject": "Anatomy",
            "page": 5
          },
          {
            "number": "18",
            "title": "Anterior abdominal wall 1 (muscles, rectus sheath, inguinal canal)",
            "subject": "Anatomy",
            "page": 5
          },
          {
            "number": "19",
            "title": "Anterior abdominal wall 2 (muscles, rectus sheath, inguinal canal)",
            "subject": "Anatomy",
            "page": 5
          },
          {
            "number": "26",
            "title": "Visceral arrangement & peritoneum",
            "subject": "Anatomy",
            "page": 5
          },
          {
            "number": "27",
            "title": "Stomach & coeliac artery",
            "subject": "Anatomy",
            "page": 5
          },
          {
            "number": "28",
            "title": "Lesser sac & omenta",
            "subject": "Anatomy",
            "page": 5
          },
          {
            "number": "32",
            "title": "Duodenum & pancreas",
            "subject": "Anatomy",
            "page": 5,
            "reference": "Books 1 & 2"
          },
          {
            "number": "40",
            "title": "Liver & biliary system",
            "subject": "Anatomy",
            "page": 5,
            "reference": "Book 2"
          },
          {
            "number": "41",
            "title": "Portal vein & portosystemic anastomosis",
            "subject": "Anatomy",
            "page": 5,
            "reference": "Book 2"
          }
        ]
      },
      {
        "name": "Histology",
        "entries": [
          {
            "number": "4",
            "title": "Structure of oral cavity",
            "subject": "Histology",
            "page": 5
          },
          {
            "number": "5",
            "title": "Oesophagus",
            "subject": "Histology",
            "page": 5
          },
          {
            "number": "6",
            "title": "Stomach",
            "subject": "Histology",
            "page": 5
          }
        ]
      },
      {
        "name": "Biochemistry",
        "entries": [
          {
            "number": "11",
            "title": "Nutritional overview & dietary carbohydrates",
            "subject": "Biochemistry",
            "page": 5
          },
          {
            "number": "13",
            "title": "Dietary proteins & fat 1",
            "subject": "Biochemistry",
            "page": 5
          },
          {
            "number": "14",
            "title": "Dietary proteins & fat 2",
            "subject": "Biochemistry",
            "page": 5
          },
          {
            "number": "23",
            "title": "Micro-nutrients (Vitamins)",
            "subject": "Biochemistry",
            "page": 5
          },
          {
            "number": "24",
            "title": "Micro-nutrients (Minerals)",
            "subject": "Biochemistry",
            "page": 5
          },
          {
            "number": "45",
            "title": "Biochemical basis of fatty liver",
            "subject": "Biochemistry",
            "page": 5,
            "reference": "Book 2"
          }
        ]
      },
      {
        "name": "Physiology",
        "entries": [
          {
            "number": "1",
            "title": "General functions of digestive system, chewing & salivary secretion 1",
            "subject": "Physiology",
            "page": 5
          },
          {
            "number": "2",
            "title": "General functions of digestive system, chewing & salivary secretion 2",
            "subject": "Physiology",
            "page": 5
          },
          {
            "number": "8",
            "title": "Swallowing",
            "subject": "Physiology",
            "page": 5
          },
          {
            "number": "12",
            "title": "Stomach motility & vomiting",
            "subject": "Physiology",
            "page": 5
          },
          {
            "number": "21",
            "title": "Gastric secretion",
            "subject": "Physiology",
            "page": 5
          },
          {
            "number": "22",
            "title": "Control of gastric secretion & disorders",
            "subject": "Physiology",
            "page": 5
          },
          {
            "number": "39",
            "title": "Pancreatic secretion & disorders",
            "subject": "Physiology",
            "page": 6,
            "reference": "Book 2"
          },
          {
            "number": "43",
            "title": "Functions of the liver & bile",
            "subject": "Physiology",
            "page": 6,
            "reference": "Book 2"
          },
          {
            "number": "44",
            "title": "Enterohepatic circulation, bile secretion, gallbladder & splanchnic circulation",
            "subject": "Physiology",
            "page": 6,
            "reference": "Book 2"
          }
        ]
      },
      {
        "name": "Pathology",
        "entries": [
          {
            "number": "34",
            "title": "Diseases of mouth, tongue & pharynx (Salivary)",
            "subject": "Pathology",
            "page": 6
          },
          {
            "number": "35",
            "title": "Diseases of esophagus",
            "subject": "Pathology",
            "page": 6
          },
          {
            "number": "36",
            "title": "Diseases of stomach",
            "subject": "Pathology",
            "page": 6
          },
          {
            "number": "37",
            "title": "Tumors of stomach",
            "subject": "Pathology",
            "page": 6
          }
        ]
      },
      {
        "name": "Pharmacology",
        "entries": [
          {
            "number": "16",
            "title": "Antiemetics",
            "subject": "Pharmacology",
            "page": 6
          },
          {
            "number": "30",
            "title": "Drug therapy of acid related GIT disorders 1",
            "subject": "Pharmacology",
            "page": 6
          },
          {
            "number": "31",
            "title": "Drug therapy of acid related GIT disorders 2",
            "subject": "Pharmacology",
            "page": 6
          },
          {
            "number": "42",
            "title": "Drug therapy of acid related GIT disorders 3",
            "subject": "Pharmacology",
            "page": 6
          }
        ]
      },
      {
        "name": "Microbiology & Parasitology",
        "entries": [
          {
            "number": "15",
            "title": "Parasites affecting liver 1",
            "subject": "Parasitology",
            "page": 6,
            "reference": "Book 2"
          },
          {
            "number": "20",
            "title": "Parasites affecting liver 2",
            "subject": "Parasitology",
            "page": 6,
            "reference": "Book 2"
          },
          {
            "number": "25",
            "title": "GIT infection, salivary glands, esophagus & gastritis (Micro)",
            "subject": "Microbiology",
            "page": 6
          },
          {
            "number": "29",
            "title": "Parasites affecting liver 3",
            "subject": "Parasitology",
            "page": 6,
            "reference": "Book 2"
          },
          {
            "number": "33",
            "title": "Trematodes infection of SI",
            "subject": "Parasitology",
            "page": 6,
            "reference": "Book 2"
          },
          {
            "number": "38",
            "title": "Cestodes infection of SI 1",
            "subject": "Parasitology",
            "page": 6,
            "reference": "Book 2"
          }
        ]
      }
    ],
    "sessions": [
      [
        "2027-01-09T13:00:00+02:00",
        "2027-01-09T14:05:00+02:00"
      ],
      [
        "2027-01-09T14:20:00+02:00",
        "2027-01-09T15:25:00+02:00"
      ]
    ],
    "bookLabel": "Books 1 & 2",
    "scopeNote": "The GIT split follows the supplied checklist. Confirm the final lecture scope with the module team."
  },
  {
    "id": "git-2",
    "name": "GIT 2",
    "book": 2,
    "scope": "Hepatobiliary, small & large intestine",
    "color": "#91aaf2",
    "sections": [
      {
        "name": "Anatomy & Embryology",
        "entries": [
          {
            "number": "51",
            "title": "Embryology of stomach, duodenum, liver & pancreas",
            "subject": "Anatomy",
            "page": 7,
            "reference": "Books 1 & 2"
          },
          {
            "number": "66",
            "title": "Small intestine, mesentery & superior mesenteric artery",
            "subject": "Anatomy",
            "page": 7
          },
          {
            "number": "76",
            "title": "Post. abdominal wall, large intestine, IMA & sigmoid colon (Part 1)",
            "subject": "Anatomy",
            "page": 7
          },
          {
            "number": "77",
            "title": "Post. abdominal wall, large intestine, IMA & sigmoid colon (Part 2)",
            "subject": "Anatomy",
            "page": 7
          },
          {
            "number": "85",
            "title": "Rectum & anal canal",
            "subject": "Anatomy",
            "page": 7
          },
          {
            "number": "88",
            "title": "Development of midgut & hindgut",
            "subject": "Anatomy",
            "page": 7
          }
        ]
      },
      {
        "name": "Histology",
        "entries": [
          {
            "number": "46",
            "title": "Liver, gall bladder & exocrine pancreas (Part 1)",
            "subject": "Histology",
            "page": 7
          },
          {
            "number": "47",
            "title": "Liver, gall bladder & exocrine pancreas (Part 2)",
            "subject": "Histology",
            "page": 7
          },
          {
            "number": "62",
            "title": "Small intestine",
            "subject": "Histology",
            "page": 7
          },
          {
            "number": "72",
            "title": "Large intestine",
            "subject": "Histology",
            "page": 7
          }
        ]
      },
      {
        "name": "Biochemistry",
        "entries": [
          {
            "number": "52",
            "title": "Heme catabolism, uronic acid pathway, hyperbilirubinemia & jaundice",
            "subject": "Biochemistry",
            "page": 7
          },
          {
            "number": "59",
            "title": "Synthesis of bile acids & salts",
            "subject": "Biochemistry",
            "page": 7
          },
          {
            "number": "78",
            "title": "Purine & pyrimidine metabolism 1",
            "subject": "Biochemistry",
            "page": 7
          },
          {
            "number": "79",
            "title": "Purine & pyrimidine metabolism 2",
            "subject": "Biochemistry",
            "page": 7
          }
        ]
      },
      {
        "name": "Physiology",
        "entries": [
          {
            "number": "65",
            "title": "Small intestine motility & secretion",
            "subject": "Physiology",
            "page": 7
          },
          {
            "number": "70",
            "title": "Small intestine absorption 1",
            "subject": "Physiology",
            "page": 7
          },
          {
            "number": "71",
            "title": "Small intestine absorption 2",
            "subject": "Physiology",
            "page": 7
          },
          {
            "number": "84",
            "title": "Large intestine motility, secretions & absorption",
            "subject": "Physiology",
            "page": 7
          }
        ]
      },
      {
        "name": "Pathology",
        "entries": [
          {
            "number": "48",
            "title": "Liver: Viral acute hepatitis",
            "subject": "Pathology",
            "page": 7
          },
          {
            "number": "49",
            "title": "Liver: Chronic hepatitis",
            "subject": "Pathology",
            "page": 7
          },
          {
            "number": "53",
            "title": "Liver: Cirrhosis",
            "subject": "Pathology",
            "page": 7
          },
          {
            "number": "54",
            "title": "Bilharziasis, portal hypertension & jaundice",
            "subject": "Pathology",
            "page": 7
          },
          {
            "number": "63",
            "title": "Liver: Tumors",
            "subject": "Pathology",
            "page": 7
          },
          {
            "number": "64",
            "title": "Gall bladder diseases",
            "subject": "Pathology",
            "page": 7
          },
          {
            "number": "69",
            "title": "Pancreatic diseases",
            "subject": "Pathology",
            "page": 8
          },
          {
            "number": "86",
            "title": "Small intestine diseases",
            "subject": "Pathology",
            "page": 8
          },
          {
            "number": "87",
            "title": "Inflammatory bowel diseases",
            "subject": "Pathology",
            "page": 8
          },
          {
            "number": "92",
            "title": "Colonic infections & dysentery",
            "subject": "Pathology",
            "page": 8
          },
          {
            "number": "93",
            "title": "Tumors of colon & anal canal",
            "subject": "Pathology",
            "page": 8
          },
          {
            "number": "94",
            "title": "Diseases of appendix",
            "subject": "Pathology",
            "page": 8
          }
        ]
      },
      {
        "name": "Pharmacology",
        "entries": [
          {
            "number": "60",
            "title": "Hepatic failure",
            "subject": "Pharmacology",
            "page": 8
          },
          {
            "number": "61",
            "title": "Liver transplantation",
            "subject": "Pharmacology",
            "page": 8
          },
          {
            "number": "90",
            "title": "Antiamebic & antidiarrheal drugs",
            "subject": "Pharmacology",
            "page": 8
          },
          {
            "number": "91",
            "title": "Treatment of constipation & IBS",
            "subject": "Pharmacology",
            "page": 8
          }
        ]
      },
      {
        "name": "Microbiology",
        "entries": [
          {
            "number": "55",
            "title": "Hepatitis viruses (Part 1)",
            "subject": "Microbiology",
            "page": 8
          },
          {
            "number": "56",
            "title": "Hepatitis viruses (Part 2)",
            "subject": "Microbiology",
            "page": 8
          },
          {
            "number": "74",
            "title": "Watery diarrhea (Part 1)",
            "subject": "Microbiology",
            "page": 8
          },
          {
            "number": "75",
            "title": "Watery diarrhea (Part 2)",
            "subject": "Microbiology",
            "page": 8
          },
          {
            "number": "81",
            "title": "Bloody diarrhea (Part 1)",
            "subject": "Microbiology",
            "page": 8
          },
          {
            "number": "82",
            "title": "Bloody diarrhea (Part 2)",
            "subject": "Microbiology",
            "page": 8
          },
          {
            "number": "83",
            "title": "Enteric fever",
            "subject": "Microbiology",
            "page": 8
          }
        ]
      },
      {
        "name": "Parasitology",
        "entries": [
          {
            "number": "50",
            "title": "Cestodes infection of SI 2",
            "subject": "Parasitology",
            "page": 8
          },
          {
            "number": "57",
            "title": "Nematodes infection of SI 1",
            "subject": "Parasitology",
            "page": 8
          },
          {
            "number": "58",
            "title": "Nematodes infection of SI 2",
            "subject": "Parasitology",
            "page": 8
          },
          {
            "number": "67",
            "title": "Nematodes infection of SI 3",
            "subject": "Parasitology",
            "page": 8
          },
          {
            "number": "68",
            "title": "Nematodes infection of SI 4",
            "subject": "Parasitology",
            "page": 8
          },
          {
            "number": "73",
            "title": "Nematodes infection of SI 5",
            "subject": "Parasitology",
            "page": 8
          },
          {
            "number": "80",
            "title": "Protozoal infection of SI",
            "subject": "Parasitology",
            "page": 8
          },
          {
            "number": "89",
            "title": "Nematodes infection of LI",
            "subject": "Parasitology",
            "page": 8
          },
          {
            "number": "95",
            "title": "Protozoal infection of LI 1",
            "subject": "Parasitology",
            "page": 8
          },
          {
            "number": "96",
            "title": "Protozoal infection of LI 2",
            "subject": "Parasitology",
            "page": 8
          }
        ]
      }
    ],
    "sessions": [
      [
        "2027-01-16T09:00:00+02:00",
        "2027-01-16T11:05:00+02:00"
      ],
      [
        "2027-01-16T11:20:00+02:00",
        "2027-01-16T13:25:00+02:00"
      ]
    ],
    "bookLabel": "Mainly Book 2",
    "scopeNote": "The GIT split follows the supplied checklist. Confirm the final lecture scope with the module team."
  }
];

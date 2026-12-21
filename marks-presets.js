// ASU.codes marksRules.ts, revision 60db268c0c38aa3efc054f572ba78dedf39547c0.
const MARKS_PRESETS = [
  {
    "id": "MUG-3",
    "name": "Urogenital System Module",
    "sections": [
      {
        "id": "mug-assessment-1",
        "name": "Assessment 1",
        "max": 25
      },
      {
        "id": "mug-assessment-2",
        "name": "Assessment 2",
        "max": 25
      },
      {
        "id": "mug-computer-lab",
        "name": "Computer lab",
        "max": 50
      },
      {
        "id": "mug-real-lab",
        "name": "Real lab",
        "max": 10
      },
      {
        "id": "mug-activities",
        "name": "Activities",
        "max": 10
      },
      {
        "id": "mug-final-1",
        "name": "Final — Paper 1",
        "max": 30
      },
      {
        "id": "mug-final-2",
        "name": "Final — Paper 2",
        "max": 50
      }
    ],
    "boundaries": {
      "A": 170,
      "B": 150,
      "C": 130,
      "D": 120
    },
    "finalPass": {
      "sectionIds": [
        "mug-final-1",
        "mug-final-2"
      ],
      "minimum": 32
    }
  },
  {
    "id": "MGL-3",
    "name": "GIT & Liver Module",
    "sections": [
      {
        "id": "git-assessment-1",
        "name": "Assessment 1",
        "max": 34
      },
      {
        "id": "git-assessment-2",
        "name": "Assessment 2",
        "max": 34
      },
      {
        "id": "git-computer-lab",
        "name": "Computer lab",
        "max": 58
      },
      {
        "id": "git-real-lab",
        "name": "Real lab",
        "max": 20
      },
      {
        "id": "git-activities",
        "name": "Activities",
        "max": 10
      },
      {
        "id": "git-final-1",
        "name": "Final — Paper 1",
        "max": 36
      },
      {
        "id": "git-final-2",
        "name": "Final — Paper 2",
        "max": 68
      }
    ],
    "boundaries": {
      "A": 221,
      "B": 195,
      "C": 169,
      "D": 156
    },
    "finalPass": {
      "sectionIds": [
        "git-final-1",
        "git-final-2"
      ],
      "minimum": 41.6
    }
  }
];
if (typeof module !== "undefined") module.exports = MARKS_PRESETS;

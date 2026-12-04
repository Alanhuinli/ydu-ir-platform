// AUTO-GENERATED & DEDUPLICATED FROM QLIKVIEW (.xls EXPORTS) + 5 OFFICIAL CAMPUS FINANCE/TUITION PDFS (112–115)
// Strictly deduplicated against MOE UDB (110–114):
// - Historical school trends cover 100–109 only (never duplicating 110–114 MOE official figures)
// - Domestic county origins replace generic program buckets while preserving MOE international country counts

import {
  AcademicYearTrend,
  IngestedDataset,
  KnowledgeDocument,
  StudentOriginTermRecord,
} from './types';

export const QLIK_YDU_SEED_VERSION = 'qlik-pdf-ydu-20261204-v2';

export const QLIK_HISTORICAL_TRENDS: AcademicYearTrend[] = [
  {
    "rocYear": 100,
    "adYear": "2011",
    "enrolled": 8051,
    "international": 0,
    "registrationRate": 0,
    "dayStabilityRate": 0,
    "eveningStabilityRate": 0,
    "suspensionCount": 907,
    "dropoutCount": 660,
    "researchProjects": 0,
    "industryFundingMillion": 0
  },
  {
    "rocYear": 101,
    "adYear": "2012",
    "enrolled": 7463,
    "international": 0,
    "registrationRate": 0,
    "dayStabilityRate": 0,
    "eveningStabilityRate": 0,
    "suspensionCount": 952,
    "dropoutCount": 1030,
    "researchProjects": 0,
    "industryFundingMillion": 0
  },
  {
    "rocYear": 102,
    "adYear": "2013",
    "enrolled": 6818,
    "international": 0,
    "registrationRate": 0,
    "dayStabilityRate": 0,
    "eveningStabilityRate": 0,
    "suspensionCount": 821,
    "dropoutCount": 1112,
    "researchProjects": 0,
    "industryFundingMillion": 0
  },
  {
    "rocYear": 103,
    "adYear": "2014",
    "enrolled": 6118,
    "international": 0,
    "registrationRate": 0,
    "dayStabilityRate": 0,
    "eveningStabilityRate": 0,
    "suspensionCount": 716,
    "dropoutCount": 1075,
    "researchProjects": 0,
    "industryFundingMillion": 0
  },
  {
    "rocYear": 104,
    "adYear": "2015",
    "enrolled": 5525,
    "international": 0,
    "registrationRate": 0,
    "dayStabilityRate": 0,
    "eveningStabilityRate": 0,
    "suspensionCount": 476,
    "dropoutCount": 1066,
    "researchProjects": 0,
    "industryFundingMillion": 0
  },
  {
    "rocYear": 105,
    "adYear": "2016",
    "enrolled": 4775,
    "international": 0,
    "registrationRate": 0,
    "dayStabilityRate": 0,
    "eveningStabilityRate": 0,
    "suspensionCount": 392,
    "dropoutCount": 723,
    "researchProjects": 0,
    "industryFundingMillion": 0
  },
  {
    "rocYear": 106,
    "adYear": "2017",
    "enrolled": 4477,
    "international": 0,
    "registrationRate": 0,
    "dayStabilityRate": 0,
    "eveningStabilityRate": 0,
    "suspensionCount": 308,
    "dropoutCount": 664,
    "researchProjects": 0,
    "industryFundingMillion": 0
  },
  {
    "rocYear": 107,
    "adYear": "2018",
    "enrolled": 4707,
    "international": 0,
    "registrationRate": 0,
    "dayStabilityRate": 0,
    "eveningStabilityRate": 0,
    "suspensionCount": 311,
    "dropoutCount": 601,
    "researchProjects": 0,
    "industryFundingMillion": 0
  },
  {
    "rocYear": 108,
    "adYear": "2019",
    "enrolled": 4145,
    "international": 0,
    "registrationRate": 0,
    "dayStabilityRate": 0,
    "eveningStabilityRate": 0,
    "suspensionCount": 251,
    "dropoutCount": 503,
    "researchProjects": 0,
    "industryFundingMillion": 0
  },
  {
    "rocYear": 109,
    "adYear": "2020",
    "enrolled": 3834,
    "international": 0,
    "registrationRate": 0,
    "dayStabilityRate": 0,
    "eveningStabilityRate": 0,
    "suspensionCount": 226,
    "dropoutCount": 614,
    "researchProjects": 0,
    "industryFundingMillion": 0
  }
];

export const QLIK_ORIGIN_SNAPSHOTS: StudentOriginTermRecord[] = [
  {
    "academicYear": 100,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "苗栗縣",
    "count": 4369,
    "type": "本國生"
  },
  {
    "academicYear": 100,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "桃園市",
    "count": 1034,
    "type": "本國生"
  },
  {
    "academicYear": 100,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新北市",
    "count": 932,
    "type": "本國生"
  },
  {
    "academicYear": 100,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺中市",
    "count": 919,
    "type": "本國生"
  },
  {
    "academicYear": 100,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺北市",
    "count": 383,
    "type": "本國生"
  },
  {
    "academicYear": 100,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹縣",
    "count": 379,
    "type": "本國生"
  },
  {
    "academicYear": 100,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹市",
    "count": 378,
    "type": "本國生"
  },
  {
    "academicYear": 100,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "彰化縣",
    "count": 180,
    "type": "本國生"
  },
  {
    "academicYear": 100,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "其他國內縣市",
    "count": 519,
    "type": "本國生"
  },
  {
    "academicYear": 101,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "苗栗縣",
    "count": 4564,
    "type": "本國生"
  },
  {
    "academicYear": 101,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "桃園市",
    "count": 924,
    "type": "本國生"
  },
  {
    "academicYear": 101,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺中市",
    "count": 917,
    "type": "本國生"
  },
  {
    "academicYear": 101,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新北市",
    "count": 879,
    "type": "本國生"
  },
  {
    "academicYear": 101,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹縣",
    "count": 362,
    "type": "本國生"
  },
  {
    "academicYear": 101,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺北市",
    "count": 344,
    "type": "本國生"
  },
  {
    "academicYear": 101,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹市",
    "count": 327,
    "type": "本國生"
  },
  {
    "academicYear": 101,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "彰化縣",
    "count": 148,
    "type": "本國生"
  },
  {
    "academicYear": 101,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "其他國內縣市",
    "count": 490,
    "type": "本國生"
  },
  {
    "academicYear": 102,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "苗栗縣",
    "count": 4269,
    "type": "本國生"
  },
  {
    "academicYear": 102,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "桃園市",
    "count": 855,
    "type": "本國生"
  },
  {
    "academicYear": 102,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺中市",
    "count": 843,
    "type": "本國生"
  },
  {
    "academicYear": 102,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新北市",
    "count": 808,
    "type": "本國生"
  },
  {
    "academicYear": 102,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹縣",
    "count": 346,
    "type": "本國生"
  },
  {
    "academicYear": 102,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹市",
    "count": 312,
    "type": "本國生"
  },
  {
    "academicYear": 102,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺北市",
    "count": 306,
    "type": "本國生"
  },
  {
    "academicYear": 102,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "彰化縣",
    "count": 127,
    "type": "本國生"
  },
  {
    "academicYear": 102,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "其他國內縣市",
    "count": 441,
    "type": "本國生"
  },
  {
    "academicYear": 103,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "苗栗縣",
    "count": 3864,
    "type": "本國生"
  },
  {
    "academicYear": 103,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新北市",
    "count": 778,
    "type": "本國生"
  },
  {
    "academicYear": 103,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "桃園市",
    "count": 771,
    "type": "本國生"
  },
  {
    "academicYear": 103,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺中市",
    "count": 726,
    "type": "本國生"
  },
  {
    "academicYear": 103,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹縣",
    "count": 314,
    "type": "本國生"
  },
  {
    "academicYear": 103,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹市",
    "count": 289,
    "type": "本國生"
  },
  {
    "academicYear": 103,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺北市",
    "count": 247,
    "type": "本國生"
  },
  {
    "academicYear": 103,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "基隆市",
    "count": 98,
    "type": "本國生"
  },
  {
    "academicYear": 103,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "其他國內縣市",
    "count": 420,
    "type": "本國生"
  },
  {
    "academicYear": 104,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "苗栗縣",
    "count": 3650,
    "type": "本國生"
  },
  {
    "academicYear": 104,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "桃園市",
    "count": 633,
    "type": "本國生"
  },
  {
    "academicYear": 104,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺中市",
    "count": 621,
    "type": "本國生"
  },
  {
    "academicYear": 104,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新北市",
    "count": 594,
    "type": "本國生"
  },
  {
    "academicYear": 104,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹縣",
    "count": 271,
    "type": "本國生"
  },
  {
    "academicYear": 104,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹市",
    "count": 241,
    "type": "本國生"
  },
  {
    "academicYear": 104,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺北市",
    "count": 211,
    "type": "本國生"
  },
  {
    "academicYear": 104,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "宜蘭縣",
    "count": 92,
    "type": "本國生"
  },
  {
    "academicYear": 104,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "其他國內縣市",
    "count": 360,
    "type": "本國生"
  },
  {
    "academicYear": 105,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "苗栗縣",
    "count": 3094,
    "type": "本國生"
  },
  {
    "academicYear": 105,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "桃園市",
    "count": 569,
    "type": "本國生"
  },
  {
    "academicYear": 105,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺中市",
    "count": 528,
    "type": "本國生"
  },
  {
    "academicYear": 105,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新北市",
    "count": 463,
    "type": "本國生"
  },
  {
    "academicYear": 105,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹縣",
    "count": 250,
    "type": "本國生"
  },
  {
    "academicYear": 105,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹市",
    "count": 195,
    "type": "本國生"
  },
  {
    "academicYear": 105,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺北市",
    "count": 146,
    "type": "本國生"
  },
  {
    "academicYear": 105,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "宜蘭縣",
    "count": 69,
    "type": "本國生"
  },
  {
    "academicYear": 105,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "其他國內縣市",
    "count": 295,
    "type": "本國生"
  },
  {
    "academicYear": 106,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "苗栗縣",
    "count": 2945,
    "type": "本國生"
  },
  {
    "academicYear": 106,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "桃園市",
    "count": 528,
    "type": "本國生"
  },
  {
    "academicYear": 106,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺中市",
    "count": 487,
    "type": "本國生"
  },
  {
    "academicYear": 106,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新北市",
    "count": 409,
    "type": "本國生"
  },
  {
    "academicYear": 106,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹縣",
    "count": 252,
    "type": "本國生"
  },
  {
    "academicYear": 106,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹市",
    "count": 201,
    "type": "本國生"
  },
  {
    "academicYear": 106,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺北市",
    "count": 125,
    "type": "本國生"
  },
  {
    "academicYear": 106,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "彰化縣",
    "count": 70,
    "type": "本國生"
  },
  {
    "academicYear": 106,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "其他國內縣市",
    "count": 267,
    "type": "本國生"
  },
  {
    "academicYear": 107,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "苗栗縣",
    "count": 2883,
    "type": "本國生"
  },
  {
    "academicYear": 107,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "桃園市",
    "count": 535,
    "type": "本國生"
  },
  {
    "academicYear": 107,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺中市",
    "count": 514,
    "type": "本國生"
  },
  {
    "academicYear": 107,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新北市",
    "count": 431,
    "type": "本國生"
  },
  {
    "academicYear": 107,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹縣",
    "count": 250,
    "type": "本國生"
  },
  {
    "academicYear": 107,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹市",
    "count": 180,
    "type": "本國生"
  },
  {
    "academicYear": 107,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺北市",
    "count": 122,
    "type": "本國生"
  },
  {
    "academicYear": 107,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "彰化縣",
    "count": 83,
    "type": "本國生"
  },
  {
    "academicYear": 107,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "其他國內縣市",
    "count": 266,
    "type": "本國生"
  },
  {
    "academicYear": 108,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "苗栗縣",
    "count": 2588,
    "type": "本國生"
  },
  {
    "academicYear": 108,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "桃園市",
    "count": 482,
    "type": "本國生"
  },
  {
    "academicYear": 108,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺中市",
    "count": 453,
    "type": "本國生"
  },
  {
    "academicYear": 108,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新北市",
    "count": 332,
    "type": "本國生"
  },
  {
    "academicYear": 108,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹縣",
    "count": 226,
    "type": "本國生"
  },
  {
    "academicYear": 108,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹市",
    "count": 148,
    "type": "本國生"
  },
  {
    "academicYear": 108,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺北市",
    "count": 83,
    "type": "本國生"
  },
  {
    "academicYear": 108,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "彰化縣",
    "count": 80,
    "type": "本國生"
  },
  {
    "academicYear": 108,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "其他國內縣市",
    "count": 209,
    "type": "本國生"
  },
  {
    "academicYear": 109,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "苗栗縣",
    "count": 2512,
    "type": "本國生"
  },
  {
    "academicYear": 109,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺中市",
    "count": 450,
    "type": "本國生"
  },
  {
    "academicYear": 109,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "桃園市",
    "count": 439,
    "type": "本國生"
  },
  {
    "academicYear": 109,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新北市",
    "count": 271,
    "type": "本國生"
  },
  {
    "academicYear": 109,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹縣",
    "count": 219,
    "type": "本國生"
  },
  {
    "academicYear": 109,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹市",
    "count": 171,
    "type": "本國生"
  },
  {
    "academicYear": 109,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺北市",
    "count": 82,
    "type": "本國生"
  },
  {
    "academicYear": 109,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "彰化縣",
    "count": 80,
    "type": "本國生"
  },
  {
    "academicYear": 109,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "其他國內縣市",
    "count": 193,
    "type": "本國生"
  },
  {
    "academicYear": 110,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "苗栗縣",
    "count": 2363,
    "type": "本國生"
  },
  {
    "academicYear": 110,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺中市",
    "count": 422,
    "type": "本國生"
  },
  {
    "academicYear": 110,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "桃園市",
    "count": 375,
    "type": "本國生"
  },
  {
    "academicYear": 110,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹縣",
    "count": 227,
    "type": "本國生"
  },
  {
    "academicYear": 110,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新北市",
    "count": 224,
    "type": "本國生"
  },
  {
    "academicYear": 110,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹市",
    "count": 160,
    "type": "本國生"
  },
  {
    "academicYear": 110,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺北市",
    "count": 80,
    "type": "本國生"
  },
  {
    "academicYear": 110,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "彰化縣",
    "count": 74,
    "type": "本國生"
  },
  {
    "academicYear": 110,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "其他國內縣市",
    "count": 172,
    "type": "本國生"
  },
  {
    "academicYear": 111,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "苗栗縣",
    "count": 2090,
    "type": "本國生"
  },
  {
    "academicYear": 111,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "桃園市",
    "count": 368,
    "type": "本國生"
  },
  {
    "academicYear": 111,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺中市",
    "count": 351,
    "type": "本國生"
  },
  {
    "academicYear": 111,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新北市",
    "count": 247,
    "type": "本國生"
  },
  {
    "academicYear": 111,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹縣",
    "count": 222,
    "type": "本國生"
  },
  {
    "academicYear": 111,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹市",
    "count": 165,
    "type": "本國生"
  },
  {
    "academicYear": 111,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺北市",
    "count": 71,
    "type": "本國生"
  },
  {
    "academicYear": 111,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "彰化縣",
    "count": 65,
    "type": "本國生"
  },
  {
    "academicYear": 111,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "其他國內縣市",
    "count": 150,
    "type": "本國生"
  },
  {
    "academicYear": 112,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "苗栗縣",
    "count": 2213,
    "type": "本國生"
  },
  {
    "academicYear": 112,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺中市",
    "count": 311,
    "type": "本國生"
  },
  {
    "academicYear": 112,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "桃園市",
    "count": 285,
    "type": "本國生"
  },
  {
    "academicYear": 112,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新北市",
    "count": 189,
    "type": "本國生"
  },
  {
    "academicYear": 112,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹縣",
    "count": 177,
    "type": "本國生"
  },
  {
    "academicYear": 112,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹市",
    "count": 171,
    "type": "本國生"
  },
  {
    "academicYear": 112,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "彰化縣",
    "count": 58,
    "type": "本國生"
  },
  {
    "academicYear": 112,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺北市",
    "count": 48,
    "type": "本國生"
  },
  {
    "academicYear": 112,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "其他國內縣市",
    "count": 130,
    "type": "本國生"
  },
  {
    "academicYear": 113,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "苗栗縣",
    "count": 2734,
    "type": "本國生"
  },
  {
    "academicYear": 113,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺中市",
    "count": 253,
    "type": "本國生"
  },
  {
    "academicYear": 113,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "桃園市",
    "count": 222,
    "type": "本國生"
  },
  {
    "academicYear": 113,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹市",
    "count": 184,
    "type": "本國生"
  },
  {
    "academicYear": 113,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹縣",
    "count": 151,
    "type": "本國生"
  },
  {
    "academicYear": 113,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新北市",
    "count": 122,
    "type": "本國生"
  },
  {
    "academicYear": 113,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "彰化縣",
    "count": 71,
    "type": "本國生"
  },
  {
    "academicYear": 113,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺北市",
    "count": 27,
    "type": "本國生"
  },
  {
    "academicYear": 113,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "其他國內縣市",
    "count": 100,
    "type": "本國生"
  },
  {
    "academicYear": 114,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "苗栗縣",
    "count": 2939,
    "type": "本國生"
  },
  {
    "academicYear": 114,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺中市",
    "count": 196,
    "type": "本國生"
  },
  {
    "academicYear": 114,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "桃園市",
    "count": 181,
    "type": "本國生"
  },
  {
    "academicYear": 114,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹市",
    "count": 167,
    "type": "本國生"
  },
  {
    "academicYear": 114,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹縣",
    "count": 156,
    "type": "本國生"
  },
  {
    "academicYear": 114,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新北市",
    "count": 84,
    "type": "本國生"
  },
  {
    "academicYear": 114,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "彰化縣",
    "count": 74,
    "type": "本國生"
  },
  {
    "academicYear": 114,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺北市",
    "count": 25,
    "type": "本國生"
  },
  {
    "academicYear": 114,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "其他國內縣市",
    "count": 78,
    "type": "本國生"
  },
  {
    "academicYear": 115,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "苗栗縣",
    "count": 453,
    "type": "本國生"
  },
  {
    "academicYear": 115,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "桃園市",
    "count": 51,
    "type": "本國生"
  },
  {
    "academicYear": 115,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "臺中市",
    "count": 36,
    "type": "本國生"
  },
  {
    "academicYear": 115,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹市",
    "count": 34,
    "type": "本國生"
  },
  {
    "academicYear": 115,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新竹縣",
    "count": 31,
    "type": "本國生"
  },
  {
    "academicYear": 115,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "新北市",
    "count": 21,
    "type": "本國生"
  },
  {
    "academicYear": 115,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "彰化縣",
    "count": 9,
    "type": "本國生"
  },
  {
    "academicYear": 115,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "南投縣",
    "count": 5,
    "type": "本國生"
  },
  {
    "academicYear": 115,
    "semester": "ALL",
    "sourceDatasetId": "ds-qv-ydu-county-by-year",
    "region": "其他國內縣市",
    "count": 12,
    "type": "本國生"
  }
];

export const QLIK_OFFICIAL_DATASETS: IngestedDataset[] = [
  {
    "id": "ds-ydu-pdf-tuition-115",
    "name": "[校內公告 PDF] 115學年度 育達科大研究所暨大學部各年級學雜費、學分費與住宿費收費標準",
    "category": "其他校務資料集",
    "academicYear": 115,
    "semester": "ALL",
    "unitName": "會計室／教務處",
    "snapshotDate": "2026-11-10",
    "blobPartitionPath": "datasets/115/ALL/ds-ydu-pdf-tuition-115.json",
    "uploadedBy": "校內財務公開 PDF 匯入",
    "uploadedAt": "2026-12-04 23:36:00",
    "rowCount": 10,
    "appliedToDashboardCount": 0,
    "piiFieldsDetected": [],
    "piiValuesMasked": 0,
    "kSuppressedCells": 0,
    "previewRows": [
      {
        "學年度": 115,
        "學院別": "人文管理學院／休閒創意學院",
        "適用系所": "行銷所、觀休所碩士班",
        "年級": "碩一／碩二",
        "學費": 36240,
        "雜費": 8780,
        "電腦網路費": 300,
        "語言實習費": 0,
        "團保費": 540,
        "註冊費合計元": 45860,
        "每學期住宿費含冷氣預收": 9500
      },
      {
        "學年度": 115,
        "學院別": "人文管理學院／休閒創意學院",
        "適用系所": "行銷、幼保、社工、觀休、休運、餐旅、時尚",
        "年級": "四技大一／大二",
        "學費": 36240,
        "雜費": 8780,
        "電腦網路費": 1000,
        "語言實習費": 500,
        "團保費": 540,
        "註冊費合計元": 47060,
        "每學期住宿費含冷氣預收": 9500
      },
      {
        "學年度": 115,
        "學院別": "人文管理學院／休閒創意學院",
        "適用系所": "行銷、幼保、社工、觀休、休運、餐旅、時尚",
        "年級": "四技大三／大四",
        "學費": 36240,
        "雜費": 8780,
        "電腦網路費": 300,
        "語言實習費": 0,
        "團保費": 540,
        "註冊費合計元": 45860,
        "每學期住宿費含冷氣預收": 9500
      },
      {
        "學年度": 115,
        "學院別": "科技創新學院",
        "適用系所": "資管所碩士班",
        "年級": "碩一／碩二",
        "學費": 37913,
        "雜費": 13730,
        "電腦網路費": 1000,
        "語言實習費": 0,
        "團保費": 540,
        "註冊費合計元": 53183,
        "每學期住宿費含冷氣預收": 9500
      },
      {
        "學年度": 115,
        "學院別": "科技創新學院",
        "適用系所": "資管系、物聯網學程、智慧機電系",
        "年級": "四技大一／大二",
        "學費": 37913,
        "雜費": 13730,
        "電腦網路費": 1000,
        "語言實習費": 500,
        "團保費": 540,
        "註冊費合計元": 53683,
        "每學期住宿費含冷氣預收": 9500
      },
      {
        "學年度": 115,
        "學院別": "科技創新學院",
        "適用系所": "資管系、物聯網學程、智慧機電系",
        "年級": "四技大三／大四",
        "學費": 37913,
        "雜費": 13730,
        "電腦網路費": 1000,
        "語言實習費": 0,
        "團保費": 540,
        "註冊費合計元": 53183,
        "每學期住宿費含冷氣預收": 9500
      },
      {
        "學年度": 115,
        "學院別": "進修部與在職專班收費標準",
        "適用系所": "資管系進修部（每節學分學雜費）",
        "年級": "各年級",
        "學費": 1598,
        "雜費": 0,
        "電腦網路費": 0,
        "語言實習費": 0,
        "團保費": 540,
        "註冊費合計元": 1598,
        "每學期住宿費含冷氣預收": 9500
      },
      {
        "學年度": 115,
        "學院別": "進修部與在職專班收費標準",
        "適用系所": "其餘各系進修部（每節學分學雜費）",
        "年級": "各年級",
        "學費": 1492,
        "雜費": 0,
        "電腦網路費": 0,
        "語言實習費": 0,
        "團保費": 540,
        "註冊費合計元": 1492,
        "每學期住宿費含冷氣預收": 9500
      },
      {
        "學年度": 115,
        "學院別": "研究所碩士在職專班",
        "適用系所": "資管所碩專（每學分6,120＋每學期雜費6,000）",
        "年級": "碩專班",
        "學費": 6120,
        "雜費": 6000,
        "電腦網路費": 0,
        "語言實習費": 0,
        "團保費": 540,
        "註冊費合計元": 12120,
        "每學期住宿費含冷氣預收": 9500
      },
      {
        "學年度": 115,
        "學院別": "研究所碩士在職專班",
        "適用系所": "行銷所、觀休所碩專（每學分5,100＋每學期雜費6,000）",
        "年級": "碩專班",
        "學費": 5100,
        "雜費": 6000,
        "電腦網路費": 0,
        "語言實習費": 0,
        "團保費": 540,
        "註冊費合計元": 11100,
        "每學期住宿費含冷氣預收": 9500
      }
    ]
  },
  {
    "id": "ds-ydu-pdf-income-112-114",
    "name": "[校內財務 PDF 2-1-1] 112–114學年度 近三年學校收入結構分析（含 114 最新決算 4.386 億元）",
    "category": "其他校務資料集",
    "academicYear": 114,
    "semester": "ALL",
    "unitName": "會計室",
    "snapshotDate": "2026-11-10",
    "blobPartitionPath": "datasets/114/ALL/ds-ydu-pdf-income-112-114.json",
    "uploadedBy": "校內財務公開 PDF 匯入",
    "uploadedAt": "2026-12-04 23:36:00",
    "rowCount": 7,
    "appliedToDashboardCount": 0,
    "piiFieldsDetected": [],
    "piiValuesMasked": 0,
    "kSuppressedCells": 0,
    "previewRows": [
      {
        "收入項目": "學雜費收入",
        "112學年度(元)": 190446670,
        "112占比(%)": 54.95,
        "113學年度(元)": 208543813,
        "113占比(%)": 51.93,
        "114學年度(元)": 241999097,
        "114占比(%)": 55.17
      },
      {
        "收入項目": "推廣教育收入",
        "112學年度(元)": 8104781,
        "112占比(%)": 2.34,
        "113學年度(元)": 7654542,
        "113占比(%)": 1.91,
        "114學年度(元)": 13980961,
        "114占比(%)": 3.19
      },
      {
        "收入項目": "產學合作收入",
        "112學年度(元)": 21958943,
        "112占比(%)": 6.34,
        "113學年度(元)": 24976780,
        "113占比(%)": 6.22,
        "114學年度(元)": 24695831,
        "114占比(%)": 5.63
      },
      {
        "收入項目": "補助及捐贈收入",
        "112學年度(元)": 96689973,
        "112占比(%)": 27.9,
        "113學年度(元)": 122247802,
        "113占比(%)": 30.44,
        "114學年度(元)": 122202770,
        "114占比(%)": 27.86
      },
      {
        "收入項目": "財務收入",
        "112學年度(元)": 10383604,
        "112占比(%)": 3,
        "113學年度(元)": 10561591,
        "113占比(%)": 2.63,
        "114學年度(元)": 10567518,
        "114占比(%)": 2.41
      },
      {
        "收入項目": "其他收入",
        "112學年度(元)": 19018065,
        "112占比(%)": 5.49,
        "113學年度(元)": 27635615,
        "113占比(%)": 6.88,
        "114學年度(元)": 25160549,
        "114占比(%)": 5.74
      },
      {
        "收入項目": "附屬機構收益",
        "112學年度(元)": 0,
        "112占比(%)": 0,
        "113學年度(元)": 0,
        "113占比(%)": 0,
        "114學年度(元)": 0,
        "114占比(%)": 0
      }
    ]
  },
  {
    "id": "ds-ydu-pdf-exp-112-114",
    "name": "[校內財務 PDF 2-1-2] 112–114學年度 近三年學校支出結構分析（教學研究訓輔占 69.63%）",
    "category": "其他校務資料集",
    "academicYear": 114,
    "semester": "ALL",
    "unitName": "會計室",
    "snapshotDate": "2026-11-10",
    "blobPartitionPath": "datasets/114/ALL/ds-ydu-pdf-exp-112-114.json",
    "uploadedBy": "校內財務公開 PDF 匯入",
    "uploadedAt": "2026-12-04 23:36:00",
    "rowCount": 8,
    "appliedToDashboardCount": 0,
    "piiFieldsDetected": [],
    "piiValuesMasked": 0,
    "kSuppressedCells": 0,
    "previewRows": [
      {
        "支出項目": "教學研究及訓輔支出",
        "112學年度(元)": 276938502,
        "112占比(%)": 67.57,
        "113學年度(元)": 290584084,
        "113占比(%)": 67.02,
        "114學年度(元)": 313273848,
        "114占比(%)": 69.63
      },
      {
        "支出項目": "行政管理支出",
        "112學年度(元)": 83672481,
        "112占比(%)": 20.42,
        "113學年度(元)": 83612383,
        "113占比(%)": 19.28,
        "114學年度(元)": 79940173,
        "114占比(%)": 17.77
      },
      {
        "支出項目": "產學合作支出",
        "112學年度(元)": 21027749,
        "112占比(%)": 5.13,
        "113學年度(元)": 23518990,
        "113占比(%)": 5.42,
        "114學年度(元)": 23423534,
        "114占比(%)": 5.21
      },
      {
        "支出項目": "獎助學金支出",
        "112學年度(元)": 7898708,
        "112占比(%)": 1.93,
        "113學年度(元)": 16689345,
        "113占比(%)": 3.85,
        "114學年度(元)": 14464971,
        "114占比(%)": 3.22
      },
      {
        "支出項目": "推廣教育支出",
        "112學年度(元)": 7256822,
        "112占比(%)": 1.77,
        "113學年度(元)": 5332357,
        "113占比(%)": 1.23,
        "114學年度(元)": 7214397,
        "114占比(%)": 1.6
      },
      {
        "支出項目": "董事會支出",
        "112學年度(元)": 5427655,
        "112占比(%)": 1.32,
        "113學年度(元)": 5214244,
        "113占比(%)": 1.2,
        "114學年度(元)": 5987855,
        "114占比(%)": 1.33
      },
      {
        "支出項目": "其他支出",
        "112學年度(元)": 5786913,
        "112占比(%)": 1.41,
        "113學年度(元)": 7367333,
        "113占比(%)": 1.7,
        "114學年度(元)": 4967975,
        "114占比(%)": 1.1
      },
      {
        "支出項目": "附屬機構損失",
        "112學年度(元)": 1848594,
        "112占比(%)": 0.45,
        "113學年度(元)": 1251632,
        "113占比(%)": 0.29,
        "114學年度(元)": 636193,
        "114占比(%)": 0.14
      }
    ]
  },
  {
    "id": "ds-ydu-pdf-teaching-cost-114",
    "name": "[校內財務 PDF 2-2-2 & 2-2-3] 112–114學年度 每生平均教學成本與三大學院學雜費占成本比率",
    "category": "其他校務資料集",
    "academicYear": 114,
    "semester": "ALL",
    "unitName": "會計室",
    "snapshotDate": "2026-11-10",
    "blobPartitionPath": "datasets/114/ALL/ds-ydu-pdf-teaching-cost-114.json",
    "uploadedBy": "校內財務公開 PDF 匯入",
    "uploadedAt": "2026-12-04 23:36:00",
    "rowCount": 9,
    "appliedToDashboardCount": 0,
    "piiFieldsDetected": [],
    "piiValuesMasked": 0,
    "kSuppressedCells": 0,
    "previewRows": [
      {
        "學年度": 112,
        "直接教學成本總額元": 368509691,
        "日間部學生數": 1303,
        "進修部學生數": 1600,
        "日間部每生平均教學成本元": 175230,
        "進修部每生平均教學成本元": 87615
      },
      {
        "學年度": 113,
        "直接教學成本總額元": 390885812,
        "日間部學生數": 1748,
        "進修部學生數": 1489,
        "日間部每生平均教學成本元": 156825,
        "進修部每生平均教學成本元": 78412
      },
      {
        "學年度": 114,
        "直接教學成本總額元": 407678992,
        "日間部學生數": 2008,
        "進修部學生數": 1448,
        "日間部每生平均教學成本元": 149224,
        "進修部每生平均教學成本元": 74612
      },
      {
        "學年度": 114,
        "學院與類別": "科技創新學院（資管、多遊、物聯、機電）",
        "部別": "日間部",
        "學雜費標準A元": 103286,
        "平均每生教學成本B元": 149224,
        "學雜費占教學成本比(%)": 69.22
      },
      {
        "學年度": 114,
        "學院與類別": "人文管理學院",
        "部別": "日間部",
        "學雜費標準A元": 90040,
        "平均每生教學成本B元": 149224,
        "學雜費占教學成本比(%)": 60.34
      },
      {
        "學年度": 114,
        "學院與類別": "休閒創意學院",
        "部別": "日間部",
        "學雜費標準A元": 90040,
        "平均每生教學成本B元": 149224,
        "學雜費占教學成本比(%)": 60.34
      },
      {
        "學年度": 114,
        "學院與類別": "科技創新學院（資管、多遊、物聯、機電）",
        "部別": "進修部",
        "學雜費標準A元": 51136,
        "平均每生教學成本B元": 74612,
        "學雜費占教學成本比(%)": 68.54
      },
      {
        "學年度": 114,
        "學院與類別": "人文管理學院",
        "部別": "進修部",
        "學雜費標準A元": 47744,
        "平均每生教學成本B元": 74612,
        "學雜費占教學成本比(%)": 63.99
      },
      {
        "學年度": 114,
        "學院與類別": "休閒創意學院",
        "部別": "進修部",
        "學雜費標準A元": 47744,
        "平均每生教學成本B元": 74612,
        "學雜費占教學成本比(%)": 63.99
      }
    ]
  },
  {
    "id": "ds-qv-ydu-earned-credits",
    "name": "[QlikView 實得學分率分析] 全校 35 系組學生實得學分率統計（全校平均 91.23%）",
    "category": "其他校務資料集",
    "academicYear": 114,
    "semester": "ALL",
    "unitName": "教務處（QlikView 移轉）",
    "snapshotDate": "2026-11-10",
    "blobPartitionPath": "datasets/114/ALL/ds-qv-ydu-earned-credits.json",
    "uploadedBy": "舊版 QlikView 系統去重移轉",
    "uploadedAt": "2026-12-04 23:36:00",
    "rowCount": 35,
    "appliedToDashboardCount": 0,
    "piiFieldsDetected": [],
    "piiValuesMasked": 0,
    "kSuppressedCells": 0,
    "previewRows": [
      {
        "系所與學制": "資研(碩士專班)",
        "實得學分率(%)": 100,
        "樣本學生數": 49
      },
      {
        "系所與學制": "休研(碩士專班)",
        "實得學分率(%)": 100,
        "樣本學生數": 20
      },
      {
        "系所與學制": "幼保(二技進修部)",
        "實得學分率(%)": 99.2,
        "樣本學生數": 258
      },
      {
        "系所與學制": "社工(二技進修部)",
        "實得學分率(%)": 98.95,
        "樣本學生數": 291
      },
      {
        "系所與學制": "資研(碩士班)",
        "實得學分率(%)": 98,
        "樣本學生數": 21
      },
      {
        "系所與學制": "行銷(二技進修部)",
        "實得學分率(%)": 97.52,
        "樣本學生數": 160
      },
      {
        "系所與學制": "觀休(碩士專班)",
        "實得學分率(%)": 97.32,
        "樣本學生數": 29
      },
      {
        "系所與學制": "社會工作(二技進修部)",
        "實得學分率(%)": 96.67,
        "樣本學生數": 3
      },
      {
        "系所與學制": "行研(碩士專班)",
        "實得學分率(%)": 96.58,
        "樣本學生數": 60
      },
      {
        "系所與學制": "社工(四技日)",
        "實得學分率(%)": 95.98,
        "樣本學生數": 96
      },
      {
        "系所與學制": "觀休(碩士班)",
        "實得學分率(%)": 95.59,
        "樣本學生數": 29
      },
      {
        "系所與學制": "時尚(四技日)",
        "實得學分率(%)": 95.11,
        "樣本學生數": 145
      },
      {
        "系所與學制": "時尚(二技進修部)",
        "實得學分率(%)": 95.1,
        "樣本學生數": 73
      },
      {
        "系所與學制": "休管(二技進修部)",
        "實得學分率(%)": 94.56,
        "樣本學生數": 84
      },
      {
        "系所與學制": "休研(碩士班)",
        "實得學分率(%)": 94.29,
        "樣本學生數": 10
      },
      {
        "系所與學制": "應日(四技進修部)",
        "實得學分率(%)": 94.21,
        "樣本學生數": 9
      },
      {
        "系所與學制": "休管(四技進修部)",
        "實得學分率(%)": 94.2,
        "樣本學生數": 147
      },
      {
        "系所與學制": "資管(四技日)",
        "實得學分率(%)": 93.1,
        "樣本學生數": 111
      },
      {
        "系所與學制": "時尚(四技進修部)",
        "實得學分率(%)": 92.39,
        "樣本學生數": 135
      },
      {
        "系所與學制": "應日(四技日)",
        "實得學分率(%)": 92.08,
        "樣本學生數": 152
      },
      {
        "系所與學制": "物聯學程(四技日)",
        "實得學分率(%)": 91.35,
        "樣本學生數": 115
      },
      {
        "系所與學制": "幼保(四技日)",
        "實得學分率(%)": 91.34,
        "樣本學生數": 117
      },
      {
        "系所與學制": "行銷(四技日)",
        "實得學分率(%)": 90.02,
        "樣本學生數": 106
      },
      {
        "系所與學制": "餐旅(四技進修部)",
        "實得學分率(%)": 87.99,
        "樣本學生數": 147
      },
      {
        "系所與學制": "行研(碩士班)",
        "實得學分率(%)": 87.8,
        "樣本學生數": 17
      },
      {
        "系所與學制": "觀休(二技進修部)",
        "實得學分率(%)": 87.53,
        "樣本學生數": 88
      },
      {
        "系所與學制": "餐旅(四技日)",
        "實得學分率(%)": 86.86,
        "樣本學生數": 315
      },
      {
        "系所與學制": "觀休(四技日)",
        "實得學分率(%)": 86.75,
        "樣本學生數": 28
      },
      {
        "系所與學制": "資管(四技進修部)",
        "實得學分率(%)": 86.44,
        "樣本學生數": 260
      },
      {
        "系所與學制": "多遊(四技日)",
        "實得學分率(%)": 85.97,
        "樣本學生數": 130
      },
      {
        "系所與學制": "行銷(四技進修部)",
        "實得學分率(%)": 84.22,
        "樣本學生數": 140
      },
      {
        "系所與學制": "休管(四技日)",
        "實得學分率(%)": 83.85,
        "樣本學生數": 141
      },
      {
        "系所與學制": "休運(四技日)",
        "實得學分率(%)": 83.8,
        "樣本學生數": 200
      },
      {
        "系所與學制": "觀休(四技進修部)",
        "實得學分率(%)": 79.82,
        "樣本學生數": 44
      },
      {
        "系所與學制": "社會工作(四技日)",
        "實得學分率(%)": 77.5,
        "樣本學生數": 1
      }
    ]
  },
  {
    "id": "ds-qv-ydu-history-088-109",
    "name": "[QlikView 歷年休退分析] 088–109學年度 全校在學、休學與退學人數歷史序列（去重不重疊 110–114）",
    "category": "其他校務資料集",
    "academicYear": 109,
    "semester": "ALL",
    "unitName": "教務處／學生事務處（QlikView 移轉）",
    "snapshotDate": "2026-11-10",
    "blobPartitionPath": "datasets/109/ALL/ds-qv-ydu-history-088-109.json",
    "uploadedBy": "舊版 QlikView 系統去重移轉",
    "uploadedAt": "2026-12-04 23:36:00",
    "rowCount": 23,
    "appliedToDashboardCount": 0,
    "piiFieldsDetected": [],
    "piiValuesMasked": 0,
    "kSuppressedCells": 0,
    "previewRows": [
      {
        "學年度": 87,
        "西元年": 1998,
        "第1學期在學人數": 0,
        "第2學期在學人數": 0,
        "全學年休學人次": 0,
        "全學年退學人數": 1,
        "休退合計占第1學期在學比(%)": 0
      },
      {
        "學年度": 88,
        "西元年": 1999,
        "第1學期在學人數": 1320,
        "第2學期在學人數": 1319,
        "全學年休學人次": 6,
        "全學年退學人數": 50,
        "休退合計占第1學期在學比(%)": 4.24
      },
      {
        "學年度": 89,
        "西元年": 2000,
        "第1學期在學人數": 4441,
        "第2學期在學人數": 4407,
        "全學年休學人次": 106,
        "全學年退學人數": 172,
        "休退合計占第1學期在學比(%)": 6.26
      },
      {
        "學年度": 90,
        "西元年": 2001,
        "第1學期在學人數": 7730,
        "第2學期在學人數": 7412,
        "全學年休學人次": 230,
        "全學年退學人數": 530,
        "休退合計占第1學期在學比(%)": 9.83
      },
      {
        "學年度": 91,
        "西元年": 2002,
        "第1學期在學人數": 9873,
        "第2學期在學人數": 9649,
        "全學年休學人次": 236,
        "全學年退學人數": 593,
        "休退合計占第1學期在學比(%)": 8.4
      },
      {
        "學年度": 92,
        "西元年": 2003,
        "第1學期在學人數": 10942,
        "第2學期在學人數": 10466,
        "全學年休學人次": 315,
        "全學年退學人數": 947,
        "休退合計占第1學期在學比(%)": 11.53
      },
      {
        "學年度": 93,
        "西元年": 2004,
        "第1學期在學人數": 10136,
        "第2學期在學人數": 9715,
        "全學年休學人次": 361,
        "全學年退學人數": 857,
        "休退合計占第1學期在學比(%)": 12.02
      },
      {
        "學年度": 94,
        "西元年": 2005,
        "第1學期在學人數": 9094,
        "第2學期在學人數": 8745,
        "全學年休學人次": 369,
        "全學年退學人數": 842,
        "休退合計占第1學期在學比(%)": 13.32
      },
      {
        "學年度": 95,
        "西元年": 2006,
        "第1學期在學人數": 8684,
        "第2學期在學人數": 7919,
        "全學年休學人次": 438,
        "全學年退學人數": 865,
        "休退合計占第1學期在學比(%)": 15
      },
      {
        "學年度": 96,
        "西元年": 2007,
        "第1學期在學人數": 8521,
        "第2學期在學人數": 8060,
        "全學年休學人次": 510,
        "全學年退學人數": 805,
        "休退合計占第1學期在學比(%)": 15.43
      },
      {
        "學年度": 97,
        "西元年": 2008,
        "第1學期在學人數": 8360,
        "第2學期在學人數": 8042,
        "全學年休學人次": 583,
        "全學年退學人數": 835,
        "休退合計占第1學期在學比(%)": 16.96
      },
      {
        "學年度": 98,
        "西元年": 2009,
        "第1學期在學人數": 7872,
        "第2學期在學人數": 7532,
        "全學年休學人次": 504,
        "全學年退學人數": 814,
        "休退合計占第1學期在學比(%)": 16.74
      },
      {
        "學年度": 99,
        "西元年": 2010,
        "第1學期在學人數": 7910,
        "第2學期在學人數": 7636,
        "全學年休學人次": 558,
        "全學年退學人數": 930,
        "休退合計占第1學期在學比(%)": 18.81
      },
      {
        "學年度": 100,
        "西元年": 2011,
        "第1學期在學人數": 8051,
        "第2學期在學人數": 7486,
        "全學年休學人次": 907,
        "全學年退學人數": 660,
        "休退合計占第1學期在學比(%)": 19.46
      },
      {
        "學年度": 101,
        "西元年": 2012,
        "第1學期在學人數": 7463,
        "第2學期在學人數": 6940,
        "全學年休學人次": 952,
        "全學年退學人數": 1030,
        "休退合計占第1學期在學比(%)": 26.56
      },
      {
        "學年度": 102,
        "西元年": 2013,
        "第1學期在學人數": 6818,
        "第2學期在學人數": 6288,
        "全學年休學人次": 821,
        "全學年退學人數": 1112,
        "休退合計占第1學期在學比(%)": 28.35
      },
      {
        "學年度": 103,
        "西元年": 2014,
        "第1學期在學人數": 6118,
        "第2學期在學人數": 5702,
        "全學年休學人次": 716,
        "全學年退學人數": 1075,
        "休退合計占第1學期在學比(%)": 29.27
      },
      {
        "學年度": 104,
        "西元年": 2015,
        "第1學期在學人數": 5525,
        "第2學期在學人數": 5077,
        "全學年休學人次": 476,
        "全學年退學人數": 1066,
        "休退合計占第1學期在學比(%)": 27.91
      },
      {
        "學年度": 105,
        "西元年": 2016,
        "第1學期在學人數": 4775,
        "第2學期在學人數": 4463,
        "全學年休學人次": 392,
        "全學年退學人數": 723,
        "休退合計占第1學期在學比(%)": 23.35
      },
      {
        "學年度": 106,
        "西元年": 2017,
        "第1學期在學人數": 4477,
        "第2學期在學人數": 4278,
        "全學年休學人次": 308,
        "全學年退學人數": 664,
        "休退合計占第1學期在學比(%)": 21.71
      },
      {
        "學年度": 107,
        "西元年": 2018,
        "第1學期在學人數": 4707,
        "第2學期在學人數": 4431,
        "全學年休學人次": 311,
        "全學年退學人數": 601,
        "休退合計占第1學期在學比(%)": 19.38
      },
      {
        "學年度": 108,
        "西元年": 2019,
        "第1學期在學人數": 4145,
        "第2學期在學人數": 3870,
        "全學年休學人次": 251,
        "全學年退學人數": 503,
        "休退合計占第1學期在學比(%)": 18.19
      },
      {
        "學年度": 109,
        "西元年": 2020,
        "第1學期在學人數": 3834,
        "第2學期在學人數": 3586,
        "全學年休學人次": 226,
        "全學年退學人數": 614,
        "休退合計占第1學期在學比(%)": 21.91
      }
    ]
  },
  {
    "id": "ds-qv-ydu-county-by-year",
    "name": "[QlikView 居住地分析] 100–115學年度 台灣各縣市戶籍生源人數歷年明細",
    "category": "境內外生源分布",
    "academicYear": 114,
    "semester": "ALL",
    "unitName": "招生處（QlikView 移轉）",
    "snapshotDate": "2026-11-10",
    "blobPartitionPath": "datasets/114/ALL/ds-qv-ydu-county-by-year.json",
    "uploadedBy": "舊版 QlikView 系統去重移轉",
    "uploadedAt": "2026-12-04 23:36:00",
    "rowCount": 332,
    "appliedToDashboardCount": 144,
    "piiFieldsDetected": [],
    "piiValuesMasked": 0,
    "kSuppressedCells": 0,
    "previewRows": [
      {
        "學年度": 115,
        "戶籍縣市": "宜蘭縣",
        "學生人數": 1
      },
      {
        "學年度": 115,
        "戶籍縣市": "花蓮縣",
        "學生人數": 1
      },
      {
        "學年度": 115,
        "戶籍縣市": "南投縣",
        "學生人數": 5
      },
      {
        "學年度": 115,
        "戶籍縣市": "苗栗縣",
        "學生人數": 453
      },
      {
        "學年度": 115,
        "戶籍縣市": "桃園市",
        "學生人數": 51
      },
      {
        "學年度": 115,
        "戶籍縣市": "高雄市",
        "學生人數": 1
      },
      {
        "學年度": 115,
        "戶籍縣市": "基隆市",
        "學生人數": 2
      },
      {
        "學年度": 115,
        "戶籍縣市": "雲林縣",
        "學生人數": 1
      },
      {
        "學年度": 115,
        "戶籍縣市": "新北市",
        "學生人數": 21
      },
      {
        "學年度": 115,
        "戶籍縣市": "新竹市",
        "學生人數": 34
      },
      {
        "學年度": 115,
        "戶籍縣市": "新竹縣",
        "學生人數": 31
      },
      {
        "學年度": 115,
        "戶籍縣市": "彰化縣",
        "學生人數": 9
      },
      {
        "學年度": 115,
        "戶籍縣市": "臺中市",
        "學生人數": 36
      },
      {
        "學年度": 115,
        "戶籍縣市": "臺北市",
        "學生人數": 4
      },
      {
        "學年度": 115,
        "戶籍縣市": "臺南市",
        "學生人數": 2
      },
      {
        "學年度": 114,
        "戶籍縣市": "宜蘭縣",
        "學生人數": 5
      },
      {
        "學年度": 114,
        "戶籍縣市": "花蓮縣",
        "學生人數": 5
      },
      {
        "學年度": 114,
        "戶籍縣市": "南投縣",
        "學生人數": 19
      },
      {
        "學年度": 114,
        "戶籍縣市": "屏東縣",
        "學生人數": 3
      },
      {
        "學年度": 114,
        "戶籍縣市": "苗栗縣",
        "學生人數": 2939
      },
      {
        "學年度": 114,
        "戶籍縣市": "桃園市",
        "學生人數": 181
      },
      {
        "學年度": 114,
        "戶籍縣市": "高雄市",
        "學生人數": 6
      },
      {
        "學年度": 114,
        "戶籍縣市": "基隆市",
        "學生人數": 7
      },
      {
        "學年度": 114,
        "戶籍縣市": "雲林縣",
        "學生人數": 14
      },
      {
        "學年度": 114,
        "戶籍縣市": "新北市",
        "學生人數": 84
      },
      {
        "學年度": 114,
        "戶籍縣市": "新竹市",
        "學生人數": 167
      },
      {
        "學年度": 114,
        "戶籍縣市": "新竹縣",
        "學生人數": 156
      },
      {
        "學年度": 114,
        "戶籍縣市": "嘉義市",
        "學生人數": 4
      },
      {
        "學年度": 114,
        "戶籍縣市": "嘉義縣",
        "學生人數": 8
      },
      {
        "學年度": 114,
        "戶籍縣市": "彰化縣",
        "學生人數": 74
      },
      {
        "學年度": 114,
        "戶籍縣市": "臺中市",
        "學生人數": 196
      },
      {
        "學年度": 114,
        "戶籍縣市": "臺北市",
        "學生人數": 25
      },
      {
        "學年度": 114,
        "戶籍縣市": "臺東縣",
        "學生人數": 1
      },
      {
        "學年度": 114,
        "戶籍縣市": "臺南市",
        "學生人數": 6
      },
      {
        "學年度": 113,
        "戶籍縣市": "宜蘭縣",
        "學生人數": 10
      },
      {
        "學年度": 113,
        "戶籍縣市": "花蓮縣",
        "學生人數": 6
      },
      {
        "學年度": 113,
        "戶籍縣市": "南投縣",
        "學生人數": 25
      },
      {
        "學年度": 113,
        "戶籍縣市": "屏東縣",
        "學生人數": 3
      },
      {
        "學年度": 113,
        "戶籍縣市": "苗栗縣",
        "學生人數": 2734
      },
      {
        "學年度": 113,
        "戶籍縣市": "桃園市",
        "學生人數": 222
      },
      {
        "學年度": 113,
        "戶籍縣市": "高雄市",
        "學生人數": 7
      },
      {
        "學年度": 113,
        "戶籍縣市": "基隆市",
        "學生人數": 10
      },
      {
        "學年度": 113,
        "戶籍縣市": "雲林縣",
        "學生人數": 16
      },
      {
        "學年度": 113,
        "戶籍縣市": "新北市",
        "學生人數": 122
      },
      {
        "學年度": 113,
        "戶籍縣市": "新竹市",
        "學生人數": 184
      },
      {
        "學年度": 113,
        "戶籍縣市": "新竹縣",
        "學生人數": 151
      },
      {
        "學年度": 113,
        "戶籍縣市": "嘉義市",
        "學生人數": 6
      },
      {
        "學年度": 113,
        "戶籍縣市": "嘉義縣",
        "學生人數": 6
      },
      {
        "學年度": 113,
        "戶籍縣市": "彰化縣",
        "學生人數": 71
      },
      {
        "學年度": 113,
        "戶籍縣市": "臺中市",
        "學生人數": 253
      },
      {
        "學年度": 113,
        "戶籍縣市": "臺北市",
        "學生人數": 27
      },
      {
        "學年度": 113,
        "戶籍縣市": "臺東縣",
        "學生人數": 1
      },
      {
        "學年度": 113,
        "戶籍縣市": "臺南市",
        "學生人數": 10
      },
      {
        "學年度": 112,
        "戶籍縣市": "宜蘭縣",
        "學生人數": 12
      },
      {
        "學年度": 112,
        "戶籍縣市": "花蓮縣",
        "學生人數": 6
      },
      {
        "學年度": 112,
        "戶籍縣市": "南投縣",
        "學生人數": 33
      },
      {
        "學年度": 112,
        "戶籍縣市": "屏東縣",
        "學生人數": 6
      },
      {
        "學年度": 112,
        "戶籍縣市": "苗栗縣",
        "學生人數": 2213
      },
      {
        "學年度": 112,
        "戶籍縣市": "桃園市",
        "學生人數": 285
      },
      {
        "學年度": 112,
        "戶籍縣市": "高雄市",
        "學生人數": 9
      },
      {
        "學年度": 112,
        "戶籍縣市": "基隆市",
        "學生人數": 13
      },
      {
        "學年度": 112,
        "戶籍縣市": "雲林縣",
        "學生人數": 18
      },
      {
        "學年度": 112,
        "戶籍縣市": "新北市",
        "學生人數": 189
      },
      {
        "學年度": 112,
        "戶籍縣市": "新竹市",
        "學生人數": 171
      },
      {
        "學年度": 112,
        "戶籍縣市": "新竹縣",
        "學生人數": 177
      },
      {
        "學年度": 112,
        "戶籍縣市": "嘉義市",
        "學生人數": 5
      },
      {
        "學年度": 112,
        "戶籍縣市": "嘉義縣",
        "學生人數": 11
      },
      {
        "學年度": 112,
        "戶籍縣市": "彰化縣",
        "學生人數": 58
      },
      {
        "學年度": 112,
        "戶籍縣市": "臺中市",
        "學生人數": 311
      },
      {
        "學年度": 112,
        "戶籍縣市": "臺北市",
        "學生人數": 48
      },
      {
        "學年度": 112,
        "戶籍縣市": "臺東縣",
        "學生人數": 2
      },
      {
        "學年度": 112,
        "戶籍縣市": "臺南市",
        "學生人數": 14
      },
      {
        "學年度": 112,
        "戶籍縣市": "澎湖縣",
        "學生人數": 1
      },
      {
        "學年度": 111,
        "戶籍縣市": "宜蘭縣",
        "學生人數": 16
      },
      {
        "學年度": 111,
        "戶籍縣市": "花蓮縣",
        "學生人數": 10
      },
      {
        "學年度": 111,
        "戶籍縣市": "南投縣",
        "學生人數": 26
      },
      {
        "學年度": 111,
        "戶籍縣市": "屏東縣",
        "學生人數": 11
      },
      {
        "學年度": 111,
        "戶籍縣市": "苗栗縣",
        "學生人數": 2090
      },
      {
        "學年度": 111,
        "戶籍縣市": "桃園市",
        "學生人數": 368
      },
      {
        "學年度": 111,
        "戶籍縣市": "高雄市",
        "學生人數": 12
      },
      {
        "學年度": 111,
        "戶籍縣市": "基隆市",
        "學生人數": 19
      },
      {
        "學年度": 111,
        "戶籍縣市": "雲林縣",
        "學生人數": 21
      },
      {
        "學年度": 111,
        "戶籍縣市": "新北市",
        "學生人數": 247
      },
      {
        "學年度": 111,
        "戶籍縣市": "新竹市",
        "學生人數": 165
      },
      {
        "學年度": 111,
        "戶籍縣市": "新竹縣",
        "學生人數": 222
      },
      {
        "學年度": 111,
        "戶籍縣市": "嘉義市",
        "學生人數": 4
      },
      {
        "學年度": 111,
        "戶籍縣市": "嘉義縣",
        "學生人數": 14
      },
      {
        "學年度": 111,
        "戶籍縣市": "彰化縣",
        "學生人數": 65
      },
      {
        "學年度": 111,
        "戶籍縣市": "臺中市",
        "學生人數": 351
      },
      {
        "學年度": 111,
        "戶籍縣市": "臺北市",
        "學生人數": 71
      },
      {
        "學年度": 111,
        "戶籍縣市": "臺東縣",
        "學生人數": 2
      },
      {
        "學年度": 111,
        "戶籍縣市": "臺南市",
        "學生人數": 14
      },
      {
        "學年度": 111,
        "戶籍縣市": "澎湖縣",
        "學生人數": 1
      },
      {
        "學年度": 110,
        "戶籍縣市": "宜蘭縣",
        "學生人數": 22
      },
      {
        "學年度": 110,
        "戶籍縣市": "花蓮縣",
        "學生人數": 9
      },
      {
        "學年度": 110,
        "戶籍縣市": "金門縣",
        "學生人數": 2
      },
      {
        "學年度": 110,
        "戶籍縣市": "南投縣",
        "學生人數": 33
      },
      {
        "學年度": 110,
        "戶籍縣市": "屏東縣",
        "學生人數": 14
      },
      {
        "學年度": 110,
        "戶籍縣市": "苗栗縣",
        "學生人數": 2363
      },
      {
        "學年度": 110,
        "戶籍縣市": "桃園市",
        "學生人數": 375
      },
      {
        "學年度": 110,
        "戶籍縣市": "高雄市",
        "學生人數": 12
      },
      {
        "學年度": 110,
        "戶籍縣市": "基隆市",
        "學生人數": 19
      },
      {
        "學年度": 110,
        "戶籍縣市": "連江縣",
        "學生人數": 1
      },
      {
        "學年度": 110,
        "戶籍縣市": "雲林縣",
        "學生人數": 22
      },
      {
        "學年度": 110,
        "戶籍縣市": "新北市",
        "學生人數": 224
      },
      {
        "學年度": 110,
        "戶籍縣市": "新竹市",
        "學生人數": 160
      },
      {
        "學年度": 110,
        "戶籍縣市": "新竹縣",
        "學生人數": 227
      },
      {
        "學年度": 110,
        "戶籍縣市": "嘉義市",
        "學生人數": 5
      },
      {
        "學年度": 110,
        "戶籍縣市": "嘉義縣",
        "學生人數": 14
      },
      {
        "學年度": 110,
        "戶籍縣市": "彰化縣",
        "學生人數": 74
      },
      {
        "學年度": 110,
        "戶籍縣市": "臺中市",
        "學生人數": 422
      },
      {
        "學年度": 110,
        "戶籍縣市": "臺北市",
        "學生人數": 80
      },
      {
        "學年度": 110,
        "戶籍縣市": "臺東縣",
        "學生人數": 3
      },
      {
        "學年度": 110,
        "戶籍縣市": "臺南市",
        "學生人數": 14
      },
      {
        "學年度": 110,
        "戶籍縣市": "澎湖縣",
        "學生人數": 2
      },
      {
        "學年度": 109,
        "戶籍縣市": "宜蘭縣",
        "學生人數": 22
      },
      {
        "學年度": 109,
        "戶籍縣市": "花蓮縣",
        "學生人數": 9
      },
      {
        "學年度": 109,
        "戶籍縣市": "金門縣",
        "學生人數": 2
      },
      {
        "學年度": 109,
        "戶籍縣市": "南投縣",
        "學生人數": 44
      },
      {
        "學年度": 109,
        "戶籍縣市": "屏東縣",
        "學生人數": 15
      },
      {
        "學年度": 109,
        "戶籍縣市": "苗栗縣",
        "學生人數": 2512
      },
      {
        "學年度": 109,
        "戶籍縣市": "桃園市",
        "學生人數": 439
      },
      {
        "學年度": 109,
        "戶籍縣市": "高雄市",
        "學生人數": 14
      },
      {
        "學年度": 109,
        "戶籍縣市": "基隆市",
        "學生人數": 23
      },
      {
        "學年度": 109,
        "戶籍縣市": "連江縣",
        "學生人數": 1
      },
      {
        "學年度": 109,
        "戶籍縣市": "雲林縣",
        "學生人數": 22
      },
      {
        "學年度": 109,
        "戶籍縣市": "新北市",
        "學生人數": 271
      },
      {
        "學年度": 109,
        "戶籍縣市": "新竹市",
        "學生人數": 171
      },
      {
        "學年度": 109,
        "戶籍縣市": "新竹縣",
        "學生人數": 219
      },
      {
        "學年度": 109,
        "戶籍縣市": "嘉義市",
        "學生人數": 6
      },
      {
        "學年度": 109,
        "戶籍縣市": "嘉義縣",
        "學生人數": 14
      },
      {
        "學年度": 109,
        "戶籍縣市": "彰化縣",
        "學生人數": 80
      },
      {
        "學年度": 109,
        "戶籍縣市": "臺中市",
        "學生人數": 450
      },
      {
        "學年度": 109,
        "戶籍縣市": "臺北市",
        "學生人數": 82
      },
      {
        "學年度": 109,
        "戶籍縣市": "臺東縣",
        "學生人數": 4
      },
      {
        "學年度": 109,
        "戶籍縣市": "臺南市",
        "學生人數": 14
      },
      {
        "學年度": 109,
        "戶籍縣市": "澎湖縣",
        "學生人數": 3
      },
      {
        "學年度": 108,
        "戶籍縣市": "宜蘭縣",
        "學生人數": 33
      },
      {
        "學年度": 108,
        "戶籍縣市": "花蓮縣",
        "學生人數": 13
      },
      {
        "學年度": 108,
        "戶籍縣市": "金門縣",
        "學生人數": 3
      },
      {
        "學年度": 108,
        "戶籍縣市": "南投縣",
        "學生人數": 47
      },
      {
        "學年度": 108,
        "戶籍縣市": "屏東縣",
        "學生人數": 7
      },
      {
        "學年度": 108,
        "戶籍縣市": "苗栗縣",
        "學生人數": 2588
      },
      {
        "學年度": 108,
        "戶籍縣市": "桃園市",
        "學生人數": 482
      },
      {
        "學年度": 108,
        "戶籍縣市": "高雄市",
        "學生人數": 15
      },
      {
        "學年度": 108,
        "戶籍縣市": "基隆市",
        "學生人數": 31
      },
      {
        "學年度": 108,
        "戶籍縣市": "連江縣",
        "學生人數": 1
      },
      {
        "學年度": 108,
        "戶籍縣市": "雲林縣",
        "學生人數": 21
      },
      {
        "學年度": 108,
        "戶籍縣市": "新北市",
        "學生人數": 332
      },
      {
        "學年度": 108,
        "戶籍縣市": "新竹市",
        "學生人數": 148
      },
      {
        "學年度": 108,
        "戶籍縣市": "新竹縣",
        "學生人數": 226
      },
      {
        "學年度": 108,
        "戶籍縣市": "嘉義市",
        "學生人數": 5
      },
      {
        "學年度": 108,
        "戶籍縣市": "嘉義縣",
        "學生人數": 13
      },
      {
        "學年度": 108,
        "戶籍縣市": "彰化縣",
        "學生人數": 80
      },
      {
        "學年度": 108,
        "戶籍縣市": "臺中市",
        "學生人數": 453
      },
      {
        "學年度": 108,
        "戶籍縣市": "臺北市",
        "學生人數": 83
      },
      {
        "學年度": 108,
        "戶籍縣市": "臺東縣",
        "學生人數": 2
      },
      {
        "學年度": 108,
        "戶籍縣市": "臺南市",
        "學生人數": 13
      },
      {
        "學年度": 108,
        "戶籍縣市": "澎湖縣",
        "學生人數": 5
      },
      {
        "學年度": 107,
        "戶籍縣市": "宜蘭縣",
        "學生人數": 42
      },
      {
        "學年度": 107,
        "戶籍縣市": "花蓮縣",
        "學生人數": 16
      },
      {
        "學年度": 107,
        "戶籍縣市": "金門縣",
        "學生人數": 3
      },
      {
        "學年度": 107,
        "戶籍縣市": "南投縣",
        "學生人數": 61
      },
      {
        "學年度": 107,
        "戶籍縣市": "屏東縣",
        "學生人數": 14
      },
      {
        "學年度": 107,
        "戶籍縣市": "苗栗縣",
        "學生人數": 2883
      },
      {
        "學年度": 107,
        "戶籍縣市": "桃園市",
        "學生人數": 535
      },
      {
        "學年度": 107,
        "戶籍縣市": "高雄市",
        "學生人數": 14
      },
      {
        "學年度": 107,
        "戶籍縣市": "基隆市",
        "學生人數": 38
      },
      {
        "學年度": 107,
        "戶籍縣市": "連江縣",
        "學生人數": 1
      },
      {
        "學年度": 107,
        "戶籍縣市": "雲林縣",
        "學生人數": 33
      },
      {
        "學年度": 107,
        "戶籍縣市": "新北市",
        "學生人數": 431
      },
      {
        "學年度": 107,
        "戶籍縣市": "新竹市",
        "學生人數": 180
      },
      {
        "學年度": 107,
        "戶籍縣市": "新竹縣",
        "學生人數": 250
      },
      {
        "學年度": 107,
        "戶籍縣市": "嘉義市",
        "學生人數": 4
      },
      {
        "學年度": 107,
        "戶籍縣市": "嘉義縣",
        "學生人數": 14
      },
      {
        "學年度": 107,
        "戶籍縣市": "彰化縣",
        "學生人數": 83
      },
      {
        "學年度": 107,
        "戶籍縣市": "臺中市",
        "學生人數": 514
      },
      {
        "學年度": 107,
        "戶籍縣市": "臺北市",
        "學生人數": 122
      },
      {
        "學年度": 107,
        "戶籍縣市": "臺東縣",
        "學生人數": 3
      },
      {
        "學年度": 107,
        "戶籍縣市": "臺南市",
        "學生人數": 15
      },
      {
        "學年度": 107,
        "戶籍縣市": "澎湖縣",
        "學生人數": 8
      },
      {
        "學年度": 106,
        "戶籍縣市": "宜蘭縣",
        "學生人數": 49
      },
      {
        "學年度": 106,
        "戶籍縣市": "花蓮縣",
        "學生人數": 30
      },
      {
        "學年度": 106,
        "戶籍縣市": "金門縣",
        "學生人數": 3
      },
      {
        "學年度": 106,
        "戶籍縣市": "南投縣",
        "學生人數": 43
      },
      {
        "學年度": 106,
        "戶籍縣市": "屏東縣",
        "學生人數": 11
      },
      {
        "學年度": 106,
        "戶籍縣市": "苗栗縣",
        "學生人數": 2945
      },
      {
        "學年度": 106,
        "戶籍縣市": "桃園市",
        "學生人數": 528
      },
      {
        "學年度": 106,
        "戶籍縣市": "高雄市",
        "學生人數": 23
      },
      {
        "學年度": 106,
        "戶籍縣市": "基隆市",
        "學生人數": 42
      },
      {
        "學年度": 106,
        "戶籍縣市": "雲林縣",
        "學生人數": 24
      },
      {
        "學年度": 106,
        "戶籍縣市": "新北市",
        "學生人數": 409
      },
      {
        "學年度": 106,
        "戶籍縣市": "新竹市",
        "學生人數": 201
      },
      {
        "學年度": 106,
        "戶籍縣市": "新竹縣",
        "學生人數": 252
      },
      {
        "學年度": 106,
        "戶籍縣市": "嘉義市",
        "學生人數": 4
      },
      {
        "學年度": 106,
        "戶籍縣市": "嘉義縣",
        "學生人數": 13
      },
      {
        "學年度": 106,
        "戶籍縣市": "彰化縣",
        "學生人數": 70
      },
      {
        "學年度": 106,
        "戶籍縣市": "臺中市",
        "學生人數": 487
      },
      {
        "學年度": 106,
        "戶籍縣市": "臺北市",
        "學生人數": 125
      },
      {
        "學年度": 106,
        "戶籍縣市": "臺東縣",
        "學生人數": 6
      },
      {
        "學年度": 106,
        "戶籍縣市": "臺南市",
        "學生人數": 15
      },
      {
        "學年度": 106,
        "戶籍縣市": "澎湖縣",
        "學生人數": 4
      },
      {
        "學年度": 105,
        "戶籍縣市": "宜蘭縣",
        "學生人數": 69
      },
      {
        "學年度": 105,
        "戶籍縣市": "花蓮縣",
        "學生人數": 33
      },
      {
        "學年度": 105,
        "戶籍縣市": "金門縣",
        "學生人數": 9
      },
      {
        "學年度": 105,
        "戶籍縣市": "南投縣",
        "學生人數": 30
      },
      {
        "學年度": 105,
        "戶籍縣市": "屏東縣",
        "學生人數": 6
      },
      {
        "學年度": 105,
        "戶籍縣市": "苗栗縣",
        "學生人數": 3094
      },
      {
        "學年度": 105,
        "戶籍縣市": "桃園市",
        "學生人數": 569
      },
      {
        "學年度": 105,
        "戶籍縣市": "高雄市",
        "學生人數": 32
      },
      {
        "學年度": 105,
        "戶籍縣市": "基隆市",
        "學生人數": 54
      },
      {
        "學年度": 105,
        "戶籍縣市": "連江縣",
        "學生人數": 1
      },
      {
        "學年度": 105,
        "戶籍縣市": "雲林縣",
        "學生人數": 23
      },
      {
        "學年度": 105,
        "戶籍縣市": "新北市",
        "學生人數": 463
      },
      {
        "學年度": 105,
        "戶籍縣市": "新竹市",
        "學生人數": 195
      },
      {
        "學年度": 105,
        "戶籍縣市": "新竹縣",
        "學生人數": 250
      },
      {
        "學年度": 105,
        "戶籍縣市": "嘉義市",
        "學生人數": 3
      },
      {
        "學年度": 105,
        "戶籍縣市": "嘉義縣",
        "學生人數": 19
      },
      {
        "學年度": 105,
        "戶籍縣市": "彰化縣",
        "學生人數": 63
      },
      {
        "學年度": 105,
        "戶籍縣市": "臺中市",
        "學生人數": 528
      },
      {
        "學年度": 105,
        "戶籍縣市": "臺北市",
        "學生人數": 146
      },
      {
        "學年度": 105,
        "戶籍縣市": "臺東縣",
        "學生人數": 7
      },
      {
        "學年度": 105,
        "戶籍縣市": "臺南市",
        "學生人數": 13
      },
      {
        "學年度": 105,
        "戶籍縣市": "澎湖縣",
        "學生人數": 2
      },
      {
        "學年度": 104,
        "戶籍縣市": "宜蘭縣",
        "學生人數": 92
      },
      {
        "學年度": 104,
        "戶籍縣市": "花蓮縣",
        "學生人數": 38
      },
      {
        "學年度": 104,
        "戶籍縣市": "金門縣",
        "學生人數": 8
      },
      {
        "學年度": 104,
        "戶籍縣市": "南投縣",
        "學生人數": 33
      },
      {
        "學年度": 104,
        "戶籍縣市": "屏東縣",
        "學生人數": 10
      },
      {
        "學年度": 104,
        "戶籍縣市": "苗栗縣",
        "學生人數": 3650
      },
      {
        "學年度": 104,
        "戶籍縣市": "桃園市",
        "學生人數": 633
      },
      {
        "學年度": 104,
        "戶籍縣市": "高雄市",
        "學生人數": 40
      },
      {
        "學年度": 104,
        "戶籍縣市": "基隆市",
        "學生人數": 80
      },
      {
        "學年度": 104,
        "戶籍縣市": "連江縣",
        "學生人數": 2
      },
      {
        "學年度": 104,
        "戶籍縣市": "雲林縣",
        "學生人數": 26
      },
      {
        "學年度": 104,
        "戶籍縣市": "新北市",
        "學生人數": 594
      },
      {
        "學年度": 104,
        "戶籍縣市": "新竹市",
        "學生人數": 241
      },
      {
        "學年度": 104,
        "戶籍縣市": "新竹縣",
        "學生人數": 271
      },
      {
        "學年度": 104,
        "戶籍縣市": "嘉義市",
        "學生人數": 4
      },
      {
        "學年度": 104,
        "戶籍縣市": "嘉義縣",
        "學生人數": 15
      },
      {
        "學年度": 104,
        "戶籍縣市": "彰化縣",
        "學生人數": 79
      },
      {
        "學年度": 104,
        "戶籍縣市": "臺中市",
        "學生人數": 621
      },
      {
        "學年度": 104,
        "戶籍縣市": "臺北市",
        "學生人數": 211
      },
      {
        "學年度": 104,
        "戶籍縣市": "臺東縣",
        "學生人數": 9
      },
      {
        "學年度": 104,
        "戶籍縣市": "臺南市",
        "學生人數": 14
      },
      {
        "學年度": 104,
        "戶籍縣市": "澎湖縣",
        "學生人數": 2
      },
      {
        "學年度": 103,
        "戶籍縣市": "宜蘭縣",
        "學生人數": 97
      },
      {
        "學年度": 103,
        "戶籍縣市": "花蓮縣",
        "學生人數": 40
      },
      {
        "學年度": 103,
        "戶籍縣市": "金門縣",
        "學生人數": 9
      },
      {
        "學年度": 103,
        "戶籍縣市": "南投縣",
        "學生人數": 43
      },
      {
        "學年度": 103,
        "戶籍縣市": "屏東縣",
        "學生人數": 14
      },
      {
        "學年度": 103,
        "戶籍縣市": "苗栗縣",
        "學生人數": 3864
      },
      {
        "學年度": 103,
        "戶籍縣市": "桃園市",
        "學生人數": 771
      },
      {
        "學年度": 103,
        "戶籍縣市": "高雄市",
        "學生人數": 41
      },
      {
        "學年度": 103,
        "戶籍縣市": "基隆市",
        "學生人數": 98
      },
      {
        "學年度": 103,
        "戶籍縣市": "連江縣",
        "學生人數": 1
      },
      {
        "學年度": 103,
        "戶籍縣市": "雲林縣",
        "學生人數": 27
      },
      {
        "學年度": 103,
        "戶籍縣市": "新北市",
        "學生人數": 778
      },
      {
        "學年度": 103,
        "戶籍縣市": "新竹市",
        "學生人數": 289
      },
      {
        "學年度": 103,
        "戶籍縣市": "新竹縣",
        "學生人數": 314
      },
      {
        "學年度": 103,
        "戶籍縣市": "嘉義市",
        "學生人數": 4
      },
      {
        "學年度": 103,
        "戶籍縣市": "嘉義縣",
        "學生人數": 16
      },
      {
        "學年度": 103,
        "戶籍縣市": "彰化縣",
        "學生人數": 94
      },
      {
        "學年度": 103,
        "戶籍縣市": "臺中市",
        "學生人數": 726
      },
      {
        "學年度": 103,
        "戶籍縣市": "臺北市",
        "學生人數": 247
      },
      {
        "學年度": 103,
        "戶籍縣市": "臺東縣",
        "學生人數": 12
      },
      {
        "學年度": 103,
        "戶籍縣市": "臺南市",
        "學生人數": 20
      },
      {
        "學年度": 103,
        "戶籍縣市": "澎湖縣",
        "學生人數": 2
      },
      {
        "學年度": 102,
        "戶籍縣市": "宜蘭縣",
        "學生人數": 88
      },
      {
        "學年度": 102,
        "戶籍縣市": "花蓮縣",
        "學生人數": 42
      },
      {
        "學年度": 102,
        "戶籍縣市": "金門縣",
        "學生人數": 8
      },
      {
        "學年度": 102,
        "戶籍縣市": "南投縣",
        "學生人數": 52
      },
      {
        "學年度": 102,
        "戶籍縣市": "屏東縣",
        "學生人數": 19
      },
      {
        "學年度": 102,
        "戶籍縣市": "苗栗縣",
        "學生人數": 4269
      },
      {
        "學年度": 102,
        "戶籍縣市": "桃園市",
        "學生人數": 855
      },
      {
        "學年度": 102,
        "戶籍縣市": "高雄市",
        "學生人數": 47
      },
      {
        "學年度": 102,
        "戶籍縣市": "基隆市",
        "學生人數": 101
      },
      {
        "學年度": 102,
        "戶籍縣市": "連江縣",
        "學生人數": 1
      },
      {
        "學年度": 102,
        "戶籍縣市": "雲林縣",
        "學生人數": 29
      },
      {
        "學年度": 102,
        "戶籍縣市": "新北市",
        "學生人數": 808
      },
      {
        "學年度": 102,
        "戶籍縣市": "新竹市",
        "學生人數": 312
      },
      {
        "學年度": 102,
        "戶籍縣市": "新竹縣",
        "學生人數": 346
      },
      {
        "學年度": 102,
        "戶籍縣市": "嘉義市",
        "學生人數": 6
      },
      {
        "學年度": 102,
        "戶籍縣市": "嘉義縣",
        "學生人數": 16
      },
      {
        "學年度": 102,
        "戶籍縣市": "彰化縣",
        "學生人數": 127
      },
      {
        "學年度": 102,
        "戶籍縣市": "臺中市",
        "學生人數": 843
      },
      {
        "學年度": 102,
        "戶籍縣市": "臺北市",
        "學生人數": 306
      },
      {
        "學年度": 102,
        "戶籍縣市": "臺東縣",
        "學生人數": 11
      },
      {
        "學年度": 102,
        "戶籍縣市": "臺南市",
        "學生人數": 21
      },
      {
        "學年度": 101,
        "戶籍縣市": "宜蘭縣",
        "學生人數": 101
      },
      {
        "學年度": 101,
        "戶籍縣市": "花蓮縣",
        "學生人數": 47
      },
      {
        "學年度": 101,
        "戶籍縣市": "金門縣",
        "學生人數": 11
      },
      {
        "學年度": 101,
        "戶籍縣市": "南投縣",
        "學生人數": 61
      },
      {
        "學年度": 101,
        "戶籍縣市": "屏東縣",
        "學生人數": 21
      },
      {
        "學年度": 101,
        "戶籍縣市": "苗栗縣",
        "學生人數": 4564
      },
      {
        "學年度": 101,
        "戶籍縣市": "桃園市",
        "學生人數": 924
      },
      {
        "學年度": 101,
        "戶籍縣市": "高雄市",
        "學生人數": 51
      },
      {
        "學年度": 101,
        "戶籍縣市": "基隆市",
        "學生人數": 105
      },
      {
        "學年度": 101,
        "戶籍縣市": "連江縣",
        "學生人數": 1
      },
      {
        "學年度": 101,
        "戶籍縣市": "雲林縣",
        "學生人數": 27
      },
      {
        "學年度": 101,
        "戶籍縣市": "新北市",
        "學生人數": 879
      },
      {
        "學年度": 101,
        "戶籍縣市": "新竹市",
        "學生人數": 327
      },
      {
        "學年度": 101,
        "戶籍縣市": "新竹縣",
        "學生人數": 362
      },
      {
        "學年度": 101,
        "戶籍縣市": "嘉義市",
        "學生人數": 6
      },
      {
        "學年度": 101,
        "戶籍縣市": "嘉義縣",
        "學生人數": 14
      },
      {
        "學年度": 101,
        "戶籍縣市": "彰化縣",
        "學生人數": 148
      },
      {
        "學年度": 101,
        "戶籍縣市": "臺中市",
        "學生人數": 917
      },
      {
        "學年度": 101,
        "戶籍縣市": "臺北市",
        "學生人數": 344
      },
      {
        "學年度": 101,
        "戶籍縣市": "臺東縣",
        "學生人數": 19
      },
      {
        "學年度": 101,
        "戶籍縣市": "臺南市",
        "學生人數": 26
      },
      {
        "學年度": 100,
        "戶籍縣市": "宜蘭縣",
        "學生人數": 122
      },
      {
        "學年度": 100,
        "戶籍縣市": "花蓮縣",
        "學生人數": 43
      },
      {
        "學年度": 100,
        "戶籍縣市": "金門縣",
        "學生人數": 11
      },
      {
        "學年度": 100,
        "戶籍縣市": "南投縣",
        "學生人數": 61
      },
      {
        "學年度": 100,
        "戶籍縣市": "屏東縣",
        "學生人數": 22
      },
      {
        "學年度": 100,
        "戶籍縣市": "苗栗縣",
        "學生人數": 4369
      },
      {
        "學年度": 100,
        "戶籍縣市": "桃園市",
        "學生人數": 1034
      },
      {
        "學年度": 100,
        "戶籍縣市": "高雄市",
        "學生人數": 52
      },
      {
        "學年度": 100,
        "戶籍縣市": "基隆市",
        "學生人數": 106
      },
      {
        "學年度": 100,
        "戶籍縣市": "連江縣",
        "學生人數": 1
      },
      {
        "學年度": 100,
        "戶籍縣市": "雲林縣",
        "學生人數": 26
      },
      {
        "學年度": 100,
        "戶籍縣市": "新北市",
        "學生人數": 932
      },
      {
        "學年度": 100,
        "戶籍縣市": "新竹市",
        "學生人數": 378
      },
      {
        "學年度": 100,
        "戶籍縣市": "新竹縣",
        "學生人數": 379
      },
      {
        "學年度": 100,
        "戶籍縣市": "嘉義市",
        "學生人數": 9
      },
      {
        "學年度": 100,
        "戶籍縣市": "嘉義縣",
        "學生人數": 16
      },
      {
        "學年度": 100,
        "戶籍縣市": "彰化縣",
        "學生人數": 180
      },
      {
        "學年度": 100,
        "戶籍縣市": "臺中市",
        "學生人數": 919
      },
      {
        "學年度": 100,
        "戶籍縣市": "臺北市",
        "學生人數": 383
      },
      {
        "學年度": 100,
        "戶籍縣市": "臺東縣",
        "學生人數": 20
      },
      {
        "學年度": 100,
        "戶籍縣市": "臺南市",
        "學生人數": 29
      },
      {
        "學年度": 100,
        "戶籍縣市": "澎湖縣",
        "學生人數": 1
      }
    ]
  },
  {
    "id": "ds-qv-ydu-county-retention-cross",
    "name": "[QlikView 生源留任交叉表] 全國 22 縣市生源人數、佔比與休退學比率交叉統計",
    "category": "其他校務資料集",
    "academicYear": 114,
    "semester": "ALL",
    "unitName": "招生處／學生事務處（QlikView 移轉）",
    "snapshotDate": "2026-11-10",
    "blobPartitionPath": "datasets/114/ALL/ds-qv-ydu-county-retention-cross.json",
    "uploadedBy": "舊版 QlikView 系統去重移轉",
    "uploadedAt": "2026-12-04 23:36:00",
    "rowCount": 22,
    "appliedToDashboardCount": 0,
    "piiFieldsDetected": [],
    "piiValuesMasked": 0,
    "kSuppressedCells": 0,
    "previewRows": [
      {
        "戶籍縣市": "苗栗縣",
        "累積入學人數": 30091,
        "生源佔比(%)": 45.83,
        "累積休學人次": 673,
        "累積退學人次": 34856,
        "休學比(%)": 2.24
      },
      {
        "戶籍縣市": "新北市",
        "累積入學人數": 7825,
        "生源佔比(%)": 11.92,
        "累積休學人次": 32,
        "累積退學人次": 8045,
        "休學比(%)": 0.41
      },
      {
        "戶籍縣市": "桃園市",
        "累積入學人數": 6430,
        "生源佔比(%)": 9.79,
        "累積休學人次": 49,
        "累積退學人次": 8031,
        "休學比(%)": 0.76
      },
      {
        "戶籍縣市": "臺中市",
        "累積入學人數": 6157,
        "生源佔比(%)": 9.38,
        "累積休學人次": 75,
        "累積退學人次": 6992,
        "休學比(%)": 1.22
      },
      {
        "戶籍縣市": "臺北市",
        "累積入學人數": 4079,
        "生源佔比(%)": 6.21,
        "累積休學人次": 3,
        "累積退學人次": 3968,
        "休學比(%)": 0.07
      },
      {
        "戶籍縣市": "新竹市",
        "累積入學人數": 2545,
        "生源佔比(%)": 3.88,
        "累積休學人次": 47,
        "累積退學人次": 2959,
        "休學比(%)": 1.85
      },
      {
        "戶籍縣市": "新竹縣",
        "累積入學人數": 2519,
        "生源佔比(%)": 3.84,
        "累積休學人次": 29,
        "累積退學人次": 3074,
        "休學比(%)": 1.15
      },
      {
        "戶籍縣市": "彰化縣",
        "累積入學人數": 1452,
        "生源佔比(%)": 2.21,
        "累積休學人次": 11,
        "累積退學人次": 1197,
        "休學比(%)": 0.76
      },
      {
        "戶籍縣市": "宜蘭縣",
        "累積入學人數": 902,
        "生源佔比(%)": 1.37,
        "累積休學人次": 2,
        "累積退學人次": 839,
        "休學比(%)": 0.22
      },
      {
        "戶籍縣市": "基隆市",
        "累積入學人數": 679,
        "生源佔比(%)": 1.03,
        "累積休學人次": 0,
        "累積退學人次": 785,
        "休學比(%)": 0
      },
      {
        "戶籍縣市": "高雄市",
        "累積入學人數": 571,
        "生源佔比(%)": 0.87,
        "累積休學人次": 0,
        "累積退學人次": 699,
        "休學比(%)": 0
      },
      {
        "戶籍縣市": "南投縣",
        "累積入學人數": 569,
        "生源佔比(%)": 0.87,
        "累積休學人次": 0,
        "累積退學人次": 558,
        "休學比(%)": 0
      },
      {
        "戶籍縣市": "雲林縣",
        "累積入學人數": 410,
        "生源佔比(%)": 0.62,
        "累積休學人次": 0,
        "累積退學人次": 397,
        "休學比(%)": 0
      },
      {
        "戶籍縣市": "花蓮縣",
        "累積入學人數": 356,
        "生源佔比(%)": 0.54,
        "累積休學人次": 7,
        "累積退學人次": 405,
        "休學比(%)": 1.97
      },
      {
        "戶籍縣市": "臺南市",
        "累積入學人數": 312,
        "生源佔比(%)": 0.48,
        "累積休學人次": 5,
        "累積退學人次": 323,
        "休學比(%)": 1.6
      },
      {
        "戶籍縣市": "嘉義縣",
        "累積入學人數": 210,
        "生源佔比(%)": 0.32,
        "累積休學人次": 0,
        "累積退學人次": 198,
        "休學比(%)": 0
      },
      {
        "戶籍縣市": "屏東縣",
        "累積入學人數": 190,
        "生源佔比(%)": 0.29,
        "累積休學人次": 0,
        "累積退學人次": 176,
        "休學比(%)": 0
      },
      {
        "戶籍縣市": "臺東縣",
        "累積入學人數": 153,
        "生源佔比(%)": 0.23,
        "累積休學人次": 0,
        "累積退學人次": 287,
        "休學比(%)": 0
      },
      {
        "戶籍縣市": "嘉義市",
        "累積入學人數": 95,
        "生源佔比(%)": 0.14,
        "累積休學人次": 0,
        "累積退學人次": 71,
        "休學比(%)": 0
      },
      {
        "戶籍縣市": "金門縣",
        "累積入學人數": 78,
        "生源佔比(%)": 0.12,
        "累積休學人次": 0,
        "累積退學人次": 95,
        "休學比(%)": 0
      },
      {
        "戶籍縣市": "澎湖縣",
        "累積入學人數": 31,
        "生源佔比(%)": 0.05,
        "累積休學人次": 0,
        "累積退學人次": 24,
        "休學比(%)": 0
      },
      {
        "戶籍縣市": "連江縣",
        "累積入學人數": 7,
        "生源佔比(%)": 0.01,
        "累積休學人次": 0,
        "累積退學人次": 6,
        "休學比(%)": 0
      }
    ]
  },
  {
    "id": "ds-qv-ydu-admission-channels",
    "name": "[QlikView 入學管道分析] 歷年全體 33 種入學管道累積人數與佔比排行（母體 67,185 人次）",
    "category": "其他校務資料集",
    "academicYear": 114,
    "semester": "ALL",
    "unitName": "招生處（QlikView 移轉）",
    "snapshotDate": "2026-11-10",
    "blobPartitionPath": "datasets/114/ALL/ds-qv-ydu-admission-channels.json",
    "uploadedBy": "舊版 QlikView 系統去重移轉",
    "uploadedAt": "2026-12-04 23:36:00",
    "rowCount": 33,
    "appliedToDashboardCount": 0,
    "piiFieldsDetected": [],
    "piiValuesMasked": 0,
    "kSuppressedCells": 0,
    "previewRows": [
      {
        "入學管道名稱": "聯合分發",
        "歷年累積人數": 22923,
        "占總母體比率(%)": 34.12
      },
      {
        "入學管道名稱": "獨立招生",
        "歷年累積人數": 16453,
        "占總母體比率(%)": 24.49
      },
      {
        "入學管道名稱": "推薦甄選(甄選入學)",
        "歷年累積人數": 7051,
        "占總母體比率(%)": 10.49
      },
      {
        "入學管道名稱": "轉學考",
        "歷年累積人數": 4305,
        "占總母體比率(%)": 6.41
      },
      {
        "入學管道名稱": "申請入學",
        "歷年累積人數": 3516,
        "占總母體比率(%)": 5.23
      },
      {
        "入學管道名稱": "國際專修部申請入學",
        "歷年累積人數": 2200,
        "占總母體比率(%)": 3.27
      },
      {
        "入學管道名稱": "外籍交換生",
        "歷年累積人數": 1928,
        "占總母體比率(%)": 2.87
      },
      {
        "入學管道名稱": "在職生:筆試(研)",
        "歷年累積人數": 1586,
        "占總母體比率(%)": 2.36
      },
      {
        "入學管道名稱": "運動績優",
        "歷年累積人數": 1109,
        "占總母體比率(%)": 1.65
      },
      {
        "入學管道名稱": "國軍營區專班",
        "歷年累積人數": 896,
        "占總母體比率(%)": 1.33
      },
      {
        "入學管道名稱": "其他",
        "歷年累積人數": 887,
        "占總母體比率(%)": 1.32
      },
      {
        "入學管道名稱": "新南向產學合作專班",
        "歷年累積人數": 779,
        "占總母體比率(%)": 1.16
      },
      {
        "入學管道名稱": "校內轉系(部)申請",
        "歷年累積人數": 752,
        "占總母體比率(%)": 1.12
      },
      {
        "入學管道名稱": "一般生:筆試(研)",
        "歷年累積人數": 545,
        "占總母體比率(%)": 0.81
      },
      {
        "入學管道名稱": "技優保甄",
        "歷年累積人數": 466,
        "占總母體比率(%)": 0.69
      },
      {
        "入學管道名稱": "二次招生",
        "歷年累積人數": 434,
        "占總母體比率(%)": 0.65
      },
      {
        "入學管道名稱": "一般生:推甄(研)",
        "歷年累積人數": 328,
        "占總母體比率(%)": 0.49
      },
      {
        "入學管道名稱": "亞太專案",
        "歷年累積人數": 254,
        "占總母體比率(%)": 0.38
      },
      {
        "入學管道名稱": "外國學生申請入學",
        "歷年累積人數": 228,
        "占總母體比率(%)": 0.34
      },
      {
        "入學管道名稱": "在職生:推甄(研)",
        "歷年累積人數": 180,
        "占總母體比率(%)": 0.27
      },
      {
        "入學管道名稱": "身心障礙甄試",
        "歷年累積人數": 119,
        "占總母體比率(%)": 0.18
      },
      {
        "入學管道名稱": "身心障礙單獨招生",
        "歷年累積人數": 82,
        "占總母體比率(%)": 0.12
      },
      {
        "入學管道名稱": "專案推甄",
        "歷年累積人數": 41,
        "占總母體比率(%)": 0.06
      },
      {
        "入學管道名稱": "外籍雙聯學制",
        "歷年累積人數": 39,
        "占總母體比率(%)": 0.06
      },
      {
        "入學管道名稱": "應屆高中畢業生（進）",
        "歷年累積人數": 22,
        "占總母體比率(%)": 0.03
      },
      {
        "入學管道名稱": "成人就讀大學單招",
        "歷年累積人數": 16,
        "占總母體比率(%)": 0.02
      },
      {
        "入學管道名稱": "海外僑生聯合招生",
        "歷年累積人數": 10,
        "占總母體比率(%)": 0.01
      },
      {
        "入學管道名稱": "產業碩士(秋季班)",
        "歷年累積人數": 10,
        "占總母體比率(%)": 0.01
      },
      {
        "入學管道名稱": "陸生聯合分發",
        "歷年累積人數": 9,
        "占總母體比率(%)": 0.01
      },
      {
        "入學管道名稱": "雙軌旗艦",
        "歷年累積人數": 8,
        "占總母體比率(%)": 0.01
      },
      {
        "入學管道名稱": "繁星計畫",
        "歷年累積人數": 4,
        "占總母體比率(%)": 0.01
      },
      {
        "入學管道名稱": "國軍退除役官兵",
        "歷年累積人數": 3,
        "占總母體比率(%)": 0
      },
      {
        "入學管道名稱": "運動甄試",
        "歷年累積人數": 2,
        "占總母體比率(%)": 0
      }
    ]
  },
  {
    "id": "ds-qv-ydu-channels-matrix-104-115",
    "name": "[QlikView 入學管道趨勢] 104–115學年度 各入學管道逐年招生人數矩陣",
    "category": "其他校務資料集",
    "academicYear": 114,
    "semester": "ALL",
    "unitName": "招生處（QlikView 移轉）",
    "snapshotDate": "2026-11-10",
    "blobPartitionPath": "datasets/114/ALL/ds-qv-ydu-channels-matrix-104-115.json",
    "uploadedBy": "舊版 QlikView 系統去重移轉",
    "uploadedAt": "2026-12-04 23:36:00",
    "rowCount": 33,
    "appliedToDashboardCount": 0,
    "piiFieldsDetected": [],
    "piiValuesMasked": 0,
    "kSuppressedCells": 0,
    "previewRows": [
      {
        "入學管道": "一般生:推甄(研)",
        "104學年": 27,
        "105學年": 18,
        "106學年": 28,
        "107學年": 35,
        "108學年": 32,
        "109學年": 25,
        "110學年": 26,
        "111學年": 28,
        "112學年": 22,
        "113學年": 24,
        "114學年": 13,
        "115學年": 2
      },
      {
        "入學管道": "一般生:筆試(研)",
        "104學年": 42,
        "105學年": 38,
        "106學年": 44,
        "107學年": 46,
        "108學年": 43,
        "109學年": 52,
        "110學年": 48,
        "111學年": 67,
        "112學年": 56,
        "113學年": 47,
        "114學年": 45,
        "115學年": 15
      },
      {
        "入學管道": "二次招生",
        "104學年": 0,
        "105學年": 0,
        "106學年": 0,
        "107學年": 0,
        "108學年": 0,
        "109學年": 0,
        "110學年": 0,
        "111學年": 0,
        "112學年": 0,
        "113學年": 0,
        "114學年": 0,
        "115學年": 0
      },
      {
        "入學管道": "外國學生申請入學",
        "104學年": 44,
        "105學年": 31,
        "106學年": 38,
        "107學年": 59,
        "108學年": 42,
        "109學年": 37,
        "110學年": 35,
        "111學年": 18,
        "112學年": 19,
        "113學年": 16,
        "114學年": 14,
        "115學年": 2
      },
      {
        "入學管道": "外籍交換生",
        "104學年": 53,
        "105學年": 12,
        "106學年": 0,
        "107學年": 4,
        "108學年": 1,
        "109學年": 0,
        "110學年": 0,
        "111學年": 0,
        "112學年": 0,
        "113學年": 0,
        "114學年": 0,
        "115學年": 0
      },
      {
        "入學管道": "外籍雙聯學制",
        "104學年": 0,
        "105學年": 0,
        "106學年": 0,
        "107學年": 0,
        "108學年": 0,
        "109學年": 0,
        "110學年": 0,
        "111學年": 0,
        "112學年": 0,
        "113學年": 0,
        "114學年": 0,
        "115學年": 0
      },
      {
        "入學管道": "申請入學",
        "104學年": 1100,
        "105學年": 801,
        "106學年": 589,
        "107學年": 338,
        "108學年": 190,
        "109學年": 100,
        "110學年": 76,
        "111學年": 61,
        "112學年": 48,
        "113學年": 35,
        "114學年": 27,
        "115學年": 5
      },
      {
        "入學管道": "在職生:推甄(研)",
        "104學年": 23,
        "105學年": 15,
        "106學年": 15,
        "107學年": 16,
        "108學年": 9,
        "109學年": 18,
        "110學年": 25,
        "111學年": 18,
        "112學年": 18,
        "113學年": 16,
        "114學年": 14,
        "115學年": 2
      },
      {
        "入學管道": "在職生:筆試(研)",
        "104學年": 139,
        "105學年": 164,
        "106學年": 203,
        "107學年": 241,
        "108學年": 217,
        "109學年": 252,
        "110學年": 206,
        "111學年": 209,
        "112學年": 188,
        "113學年": 193,
        "114學年": 195,
        "115學年": 22
      },
      {
        "入學管道": "成人就讀大學單招",
        "104學年": 4,
        "105學年": 2,
        "106學年": 2,
        "107學年": 1,
        "108學年": 0,
        "109學年": 0,
        "110學年": 0,
        "111學年": 0,
        "112學年": 0,
        "113學年": 0,
        "114學年": 0,
        "115學年": 0
      },
      {
        "入學管道": "技優保甄",
        "104學年": 203,
        "105學年": 152,
        "106學年": 109,
        "107學年": 86,
        "108學年": 57,
        "109學年": 41,
        "110學年": 34,
        "111學年": 23,
        "112學年": 13,
        "113學年": 10,
        "114學年": 10,
        "115學年": 3
      },
      {
        "入學管道": "身心障礙單獨招生",
        "104學年": 19,
        "105學年": 21,
        "106學年": 19,
        "107學年": 20,
        "108學年": 21,
        "109學年": 25,
        "110學年": 28,
        "111學年": 24,
        "112學年": 22,
        "113學年": 18,
        "114學年": 12,
        "115學年": 9
      },
      {
        "入學管道": "身心障礙甄試",
        "104學年": 18,
        "105學年": 19,
        "106學年": 13,
        "107學年": 13,
        "108學年": 14,
        "109學年": 19,
        "110學年": 22,
        "111學年": 30,
        "112學年": 26,
        "113學年": 22,
        "114學年": 12,
        "115學年": 3
      },
      {
        "入學管道": "亞太專案",
        "104學年": 0,
        "105學年": 0,
        "106學年": 0,
        "107學年": 251,
        "108學年": 39,
        "109學年": 12,
        "110學年": 5,
        "111學年": 0,
        "112學年": 0,
        "113學年": 0,
        "114學年": 0,
        "115學年": 0
      },
      {
        "入學管道": "其他",
        "104學年": 0,
        "105學年": 0,
        "106學年": 0,
        "107學年": 0,
        "108學年": 0,
        "109學年": 0,
        "110學年": 0,
        "111學年": 0,
        "112學年": 0,
        "113學年": 0,
        "114學年": 0,
        "115學年": 0
      },
      {
        "入學管道": "校內轉系(部)申請",
        "104學年": 262,
        "105學年": 184,
        "106學年": 115,
        "107學年": 65,
        "108學年": 40,
        "109學年": 56,
        "110學年": 47,
        "111學年": 40,
        "112學年": 10,
        "113學年": 5,
        "114學年": 0,
        "115學年": 0
      },
      {
        "入學管道": "海外僑生聯合招生",
        "104學年": 3,
        "105學年": 3,
        "106學年": 4,
        "107學年": 4,
        "108學年": 1,
        "109學年": 1,
        "110學年": 0,
        "111學年": 0,
        "112學年": 0,
        "113學年": 0,
        "114學年": 0,
        "115學年": 0
      },
      {
        "入學管道": "國軍退除役官兵",
        "104學年": 1,
        "105學年": 1,
        "106學年": 1,
        "107學年": 1,
        "108學年": 0,
        "109學年": 0,
        "110學年": 0,
        "111學年": 0,
        "112學年": 0,
        "113學年": 0,
        "114學年": 0,
        "115學年": 0
      },
      {
        "入學管道": "國軍營區專班",
        "104學年": 0,
        "105學年": 38,
        "106學年": 132,
        "107學年": 182,
        "108學年": 234,
        "109學年": 233,
        "110學年": 209,
        "111學年": 181,
        "112學年": 174,
        "113學年": 97,
        "114學年": 102,
        "115學年": 13
      },
      {
        "入學管道": "國際專修部申請入學",
        "104學年": 0,
        "105學年": 0,
        "106學年": 0,
        "107學年": 0,
        "108學年": 0,
        "109學年": 0,
        "110學年": 0,
        "111學年": 0,
        "112學年": 165,
        "113學年": 631,
        "114學年": 915,
        "115學年": 39
      },
      {
        "入學管道": "專案推甄",
        "104學年": 0,
        "105學年": 0,
        "106學年": 0,
        "107學年": 0,
        "108學年": 0,
        "109學年": 0,
        "110學年": 0,
        "111學年": 0,
        "112學年": 0,
        "113學年": 0,
        "114學年": 0,
        "115學年": 0
      },
      {
        "入學管道": "推薦甄選(甄選入學)",
        "104學年": 884,
        "105學年": 750,
        "106學年": 649,
        "107學年": 544,
        "108學年": 498,
        "109學年": 471,
        "110學年": 452,
        "111學年": 429,
        "112學年": 348,
        "113學年": 272,
        "114學年": 200,
        "115學年": 70
      },
      {
        "入學管道": "產業碩士(秋季班)",
        "104學年": 0,
        "105學年": 0,
        "106學年": 10,
        "107學年": 3,
        "108學年": 0,
        "109學年": 1,
        "110學年": 0,
        "111學年": 0,
        "112學年": 0,
        "113學年": 0,
        "114學年": 0,
        "115學年": 0
      },
      {
        "入學管道": "陸生聯合分發",
        "104學年": 0,
        "105學年": 0,
        "106學年": 0,
        "107學年": 0,
        "108學年": 0,
        "109學年": 0,
        "110學年": 0,
        "111學年": 0,
        "112學年": 0,
        "113學年": 0,
        "114學年": 0,
        "115學年": 0
      },
      {
        "入學管道": "新南向產學合作專班",
        "104學年": 0,
        "105學年": 0,
        "106學年": 71,
        "107學年": 280,
        "108學年": 256,
        "109學年": 212,
        "110學年": 186,
        "111學年": 85,
        "112學年": 190,
        "113學年": 365,
        "114學年": 434,
        "115學年": 29
      },
      {
        "入學管道": "運動甄試",
        "104學年": 2,
        "105學年": 2,
        "106學年": 1,
        "107學年": 1,
        "108學年": 0,
        "109學年": 0,
        "110學年": 0,
        "111學年": 0,
        "112學年": 0,
        "113學年": 0,
        "114學年": 0,
        "115學年": 0
      },
      {
        "入學管道": "運動績優",
        "104學年": 360,
        "105學年": 230,
        "106學年": 170,
        "107學年": 158,
        "108學年": 105,
        "109學年": 81,
        "110學年": 46,
        "111學年": 35,
        "112學年": 31,
        "113學年": 30,
        "114學年": 27,
        "115學年": 10
      },
      {
        "入學管道": "獨立招生",
        "104學年": 1877,
        "105學年": 1833,
        "106學年": 1946,
        "107學年": 2114,
        "108學年": 2124,
        "109學年": 2143,
        "110學年": 2086,
        "111學年": 1997,
        "112學年": 1866,
        "113學年": 1749,
        "114學年": 1661,
        "115學年": 345
      },
      {
        "入學管道": "應屆高中畢業生（進）",
        "104學年": 7,
        "105學年": 15,
        "106學年": 18,
        "107學年": 8,
        "108學年": 9,
        "109學年": 5,
        "110學年": 1,
        "111學年": 0,
        "112學年": 0,
        "113學年": 0,
        "114學年": 0,
        "115學年": 0
      },
      {
        "入學管道": "繁星計畫",
        "104學年": 0,
        "105學年": 0,
        "106學年": 0,
        "107學年": 0,
        "108學年": 0,
        "109學年": 1,
        "110學年": 1,
        "111學年": 1,
        "112學年": 1,
        "113學年": 0,
        "114學年": 2,
        "115學年": 1
      },
      {
        "入學管道": "聯合分發",
        "104學年": 1047,
        "105學年": 824,
        "106學年": 671,
        "107學年": 507,
        "108學年": 429,
        "109學年": 371,
        "110學年": 311,
        "111學年": 260,
        "112學年": 199,
        "113學年": 175,
        "114學年": 152,
        "115學年": 50
      },
      {
        "入學管道": "轉學考",
        "104學年": 583,
        "105學年": 470,
        "106學年": 450,
        "107學年": 354,
        "108學年": 280,
        "109學年": 297,
        "110學年": 282,
        "111學年": 229,
        "112學年": 189,
        "113學年": 161,
        "114學年": 108,
        "115學年": 37
      },
      {
        "入學管道": "雙軌旗艦",
        "104學年": 5,
        "105學年": 2,
        "106學年": 2,
        "107學年": 0,
        "108學年": 0,
        "109學年": 0,
        "110學年": 0,
        "111學年": 0,
        "112學年": 0,
        "113學年": 0,
        "114學年": 0,
        "115學年": 0
      }
    ]
  },
  {
    "id": "ds-qv-ydu-feeder-schools-top100",
    "name": "[QlikView 畢業學校分析] 入學前畢業高中職前 100 大重點生源學校人數統計",
    "category": "其他校務資料集",
    "academicYear": 114,
    "semester": "ALL",
    "unitName": "招生處（QlikView 移轉）",
    "snapshotDate": "2026-11-10",
    "blobPartitionPath": "datasets/114/ALL/ds-qv-ydu-feeder-schools-top100.json",
    "uploadedBy": "舊版 QlikView 系統去重移轉",
    "uploadedAt": "2026-12-04 23:36:00",
    "rowCount": 100,
    "appliedToDashboardCount": 0,
    "piiFieldsDetected": [],
    "piiValuesMasked": 0,
    "kSuppressedCells": 0,
    "previewRows": [
      {
        "入學前畢業學校": "君毅高中(私立)",
        "歷年累積入學人數": 3399,
        "占總母體比率(%)": 5.06
      },
      {
        "入學前畢業學校": "育達科技大學",
        "歷年累積入學人數": 3286,
        "占總母體比率(%)": 4.89
      },
      {
        "入學前畢業學校": "中興商工(私立)",
        "歷年累積入學人數": 2342,
        "占總母體比率(%)": 3.49
      },
      {
        "入學前畢業學校": "育達高中(私立)",
        "歷年累積入學人數": 2183,
        "占總母體比率(%)": 3.25
      },
      {
        "入學前畢業學校": "育達家商(私立)",
        "歷年累積入學人數": 1986,
        "占總母體比率(%)": 2.96
      },
      {
        "入學前畢業學校": "建臺高中(私立)",
        "歷年累積入學人數": 1492,
        "占總母體比率(%)": 2.22
      },
      {
        "入學前畢業學校": "苗栗高商(國立)",
        "歷年累積入學人數": 1469,
        "占總母體比率(%)": 2.19
      },
      {
        "入學前畢業學校": "光復高中(私立)",
        "歷年累積入學人數": 1460,
        "占總母體比率(%)": 2.17
      },
      {
        "入學前畢業學校": "苗栗農工(國立)",
        "歷年累積入學人數": 1293,
        "占總母體比率(%)": 1.92
      },
      {
        "入學前畢業學校": "亞太創意技術學院",
        "歷年累積入學人數": 1175,
        "占總母體比率(%)": 1.75
      },
      {
        "入學前畢業學校": "大成高中(私立)",
        "歷年累積入學人數": 1111,
        "占總母體比率(%)": 1.65
      },
      {
        "入學前畢業學校": "仁德醫護管理專科學校",
        "歷年累積入學人數": 1024,
        "占總母體比率(%)": 1.52
      },
      {
        "入學前畢業學校": "忠信高中(私立)",
        "歷年累積入學人數": 1014,
        "占總母體比率(%)": 1.51
      },
      {
        "入學前畢業學校": "致用高中(私立)",
        "歷年累積入學人數": 984,
        "占總母體比率(%)": 1.46
      },
      {
        "入學前畢業學校": "育民工家(私立)",
        "歷年累積入學人數": 945,
        "占總母體比率(%)": 1.41
      },
      {
        "入學前畢業學校": "福建對外經濟貿易職業技術學院",
        "歷年累積入學人數": 793,
        "占總母體比率(%)": 1.18
      },
      {
        "入學前畢業學校": "大湖農工(國立)",
        "歷年累積入學人數": 635,
        "占總母體比率(%)": 0.95
      },
      {
        "入學前畢業學校": "新民高中(私立)",
        "歷年累積入學人數": 565,
        "占總母體比率(%)": 0.84
      },
      {
        "入學前畢業學校": "樹人女子家商(私立)",
        "歷年累積入學人數": 542,
        "占總母體比率(%)": 0.81
      },
      {
        "入學前畢業學校": "龍德家商(私立)",
        "歷年累積入學人數": 537,
        "占總母體比率(%)": 0.8
      },
      {
        "入學前畢業學校": "開南商工(私立)",
        "歷年累積入學人數": 537,
        "占總母體比率(%)": 0.8
      },
      {
        "入學前畢業學校": "世界高中(私立)",
        "歷年累積入學人數": 453,
        "占總母體比率(%)": 0.67
      },
      {
        "入學前畢業學校": "苗栗高中(國立)",
        "歷年累積入學人數": 426,
        "占總母體比率(%)": 0.63
      },
      {
        "入學前畢業學校": "聯合大學(國立)",
        "歷年累積入學人數": 414,
        "占總母體比率(%)": 0.62
      },
      {
        "入學前畢業學校": "-",
        "歷年累積入學人數": 392,
        "占總母體比率(%)": 0.58
      },
      {
        "入學前畢業學校": "新興高中(私立)",
        "歷年累積入學人數": 371,
        "占總母體比率(%)": 0.55
      },
      {
        "入學前畢業學校": "仁德醫校(私立)",
        "歷年累積入學人數": 369,
        "占總母體比率(%)": 0.55
      },
      {
        "入學前畢業學校": "永平商工(私立)",
        "歷年累積入學人數": 369,
        "占總母體比率(%)": 0.55
      },
      {
        "入學前畢業學校": "能仁家商(私立)",
        "歷年累積入學人數": 345,
        "占總母體比率(%)": 0.51
      },
      {
        "入學前畢業學校": "慈明高中(私立)",
        "歷年累積入學人數": 328,
        "占總母體比率(%)": 0.49
      },
      {
        "入學前畢業學校": "金甌女中(私立)",
        "歷年累積入學人數": 321,
        "占總母體比率(%)": 0.48
      },
      {
        "入學前畢業學校": "治平高中(私立)",
        "歷年累積入學人數": 319,
        "占總母體比率(%)": 0.47
      },
      {
        "入學前畢業學校": "明新科技大學",
        "歷年累積入學人數": 311,
        "占總母體比率(%)": 0.46
      },
      {
        "入學前畢業學校": "明台高中(私立)",
        "歷年累積入學人數": 310,
        "占總母體比率(%)": 0.46
      },
      {
        "入學前畢業學校": "明德高中(私立)",
        "歷年累積入學人數": 308,
        "占總母體比率(%)": 0.46
      },
      {
        "入學前畢業學校": "新竹高商(國立)",
        "歷年累積入學人數": 296,
        "占總母體比率(%)": 0.44
      },
      {
        "入學前畢業學校": "東泰高中(私立)",
        "歷年累積入學人數": 281,
        "占總母體比率(%)": 0.42
      },
      {
        "入學前畢業學校": "臺灣觀光學院",
        "歷年累積入學人數": 277,
        "占總母體比率(%)": 0.41
      },
      {
        "入學前畢業學校": "臺中科技大學(國立)",
        "歷年累積入學人數": 273,
        "占總母體比率(%)": 0.41
      },
      {
        "入學前畢業學校": "嘉陽高中(私立)",
        "歷年累積入學人數": 266,
        "占總母體比率(%)": 0.4
      },
      {
        "入學前畢業學校": "曙光女中(私立)",
        "歷年累積入學人數": 265,
        "占總母體比率(%)": 0.39
      },
      {
        "入學前畢業學校": "鄭州昇達經貿管理學院",
        "歷年累積入學人數": 262,
        "占總母體比率(%)": 0.39
      },
      {
        "入學前畢業學校": "宜寧高中(私立)",
        "歷年累積入學人數": 256,
        "占總母體比率(%)": 0.38
      },
      {
        "入學前畢業學校": "興華高中(縣立)",
        "歷年累積入學人數": 254,
        "占總母體比率(%)": 0.38
      },
      {
        "入學前畢業學校": "竹南高中(國立)",
        "歷年累積入學人數": 254,
        "占總母體比率(%)": 0.38
      },
      {
        "入學前畢業學校": "嶺東高中(私立)",
        "歷年累積入學人數": 246,
        "占總母體比率(%)": 0.37
      },
      {
        "入學前畢業學校": "大華科技大學",
        "歷年累積入學人數": 228,
        "占總母體比率(%)": 0.34
      },
      {
        "入學前畢業學校": "元培醫事科技大學",
        "歷年累積入學人數": 225,
        "占總母體比率(%)": 0.33
      },
      {
        "入學前畢業學校": "僑泰高中(私立)",
        "歷年累積入學人數": 224,
        "占總母體比率(%)": 0.33
      },
      {
        "入學前畢業學校": "環球科技大學",
        "歷年累積入學人數": 220,
        "占總母體比率(%)": 0.33
      },
      {
        "入學前畢業學校": "啟英高中(私立)",
        "歷年累積入學人數": 218,
        "占總母體比率(%)": 0.32
      },
      {
        "入學前畢業學校": "振聲高中(私立)",
        "歷年累積入學人數": 216,
        "占總母體比率(%)": 0.32
      },
      {
        "入學前畢業學校": "宜蘭高商(國立)",
        "歷年累積入學人數": 208,
        "占總母體比率(%)": 0.31
      },
      {
        "入學前畢業學校": "萬能科技大學",
        "歷年累積入學人數": 207,
        "占總母體比率(%)": 0.31
      },
      {
        "入學前畢業學校": "光啟高中(私立)",
        "歷年累積入學人數": 202,
        "占總母體比率(%)": 0.3
      },
      {
        "入學前畢業學校": "仰德高中(私立)",
        "歷年累積入學人數": 200,
        "占總母體比率(%)": 0.3
      },
      {
        "入學前畢業學校": "中國科技大學",
        "歷年累積入學人數": 192,
        "占總母體比率(%)": 0.29
      },
      {
        "入學前畢業學校": "清華高中(私立)",
        "歷年累積入學人數": 176,
        "占總母體比率(%)": 0.26
      },
      {
        "入學前畢業學校": "頭城家商(國立)",
        "歷年累積入學人數": 175,
        "占總母體比率(%)": 0.26
      },
      {
        "入學前畢業學校": "康寧醫護暨管理專校",
        "歷年累積入學人數": 175,
        "占總母體比率(%)": 0.26
      },
      {
        "入學前畢業學校": "義民高中(私立)",
        "歷年累積入學人數": 172,
        "占總母體比率(%)": 0.26
      },
      {
        "入學前畢業學校": "蘭陽技術學院",
        "歷年累積入學人數": 171,
        "占總母體比率(%)": 0.25
      },
      {
        "入學前畢業學校": "泰北高中(私立)",
        "歷年累積入學人數": 170,
        "占總母體比率(%)": 0.25
      },
      {
        "入學前畢業學校": "景文高中(私立)",
        "歷年累積入學人數": 167,
        "占總母體比率(%)": 0.25
      },
      {
        "入學前畢業學校": "正德高中(私立)",
        "歷年累積入學人數": 166,
        "占總母體比率(%)": 0.25
      },
      {
        "入學前畢業學校": "崇右影藝科技大學",
        "歷年累積入學人數": 165,
        "占總母體比率(%)": 0.25
      },
      {
        "入學前畢業學校": "光隆家商(私立)",
        "歷年累積入學人數": 165,
        "占總母體比率(%)": 0.25
      },
      {
        "入學前畢業學校": "青年高中(私立)",
        "歷年累積入學人數": 163,
        "占總母體比率(%)": 0.24
      },
      {
        "入學前畢業學校": "大明高中(私立)",
        "歷年累積入學人數": 162,
        "占總母體比率(%)": 0.24
      },
      {
        "入學前畢業學校": "南亞技術學院",
        "歷年累積入學人數": 159,
        "占總母體比率(%)": 0.24
      },
      {
        "入學前畢業學校": "卓蘭實驗高中(國立)",
        "歷年累積入學人數": 153,
        "占總母體比率(%)": 0.23
      },
      {
        "入學前畢業學校": "豐原高商(國立)",
        "歷年累積入學人數": 149,
        "占總母體比率(%)": 0.22
      },
      {
        "入學前畢業學校": "陸軍專科學校",
        "歷年累積入學人數": 148,
        "占總母體比率(%)": 0.22
      },
      {
        "入學前畢業學校": "士林高商(市立)",
        "歷年累積入學人數": 145,
        "占總母體比率(%)": 0.22
      },
      {
        "入學前畢業學校": "大漢技術學院",
        "歷年累積入學人數": 142,
        "占總母體比率(%)": 0.21
      },
      {
        "入學前畢業學校": "達德商工(私立)",
        "歷年累積入學人數": 141,
        "占總母體比率(%)": 0.21
      },
      {
        "入學前畢業學校": "健行科技大學",
        "歷年累積入學人數": 139,
        "占總母體比率(%)": 0.21
      },
      {
        "入學前畢業學校": "穀保家商(私立)",
        "歷年累積入學人數": 139,
        "占總母體比率(%)": 0.21
      },
      {
        "入學前畢業學校": "羅東高商(國立)",
        "歷年累積入學人數": 138,
        "占總母體比率(%)": 0.21
      },
      {
        "入學前畢業學校": "二信高中(私立)",
        "歷年累積入學人數": 136,
        "占總母體比率(%)": 0.2
      },
      {
        "入學前畢業學校": "磐石高中(私立)",
        "歷年累積入學人數": 134,
        "占總母體比率(%)": 0.2
      },
      {
        "入學前畢業學校": "中壢家商(國立)",
        "歷年累積入學人數": 134,
        "占總母體比率(%)": 0.2
      },
      {
        "入學前畢業學校": "成功工商(私立)",
        "歷年累積入學人數": 132,
        "占總母體比率(%)": 0.2
      },
      {
        "入學前畢業學校": "僑光科技大學",
        "歷年累積入學人數": 131,
        "占總母體比率(%)": 0.19
      },
      {
        "入學前畢業學校": "新生醫護管理專科學校",
        "歷年累積入學人數": 130,
        "占總母體比率(%)": 0.19
      },
      {
        "入學前畢業學校": "內思高工(私立)",
        "歷年累積入學人數": 128,
        "占總母體比率(%)": 0.19
      },
      {
        "入學前畢業學校": "新生醫校(私立)",
        "歷年累積入學人數": 127,
        "占總母體比率(%)": 0.19
      },
      {
        "入學前畢業學校": "醒吾科技大學",
        "歷年累積入學人數": 127,
        "占總母體比率(%)": 0.19
      },
      {
        "入學前畢業學校": "稻江護理家事學校(私立)",
        "歷年累積入學人數": 127,
        "占總母體比率(%)": 0.19
      },
      {
        "入學前畢業學校": "彰化高商(國立)",
        "歷年累積入學人數": 125,
        "占總母體比率(%)": 0.19
      },
      {
        "入學前畢業學校": "文興高中(私立)",
        "歷年累積入學人數": 125,
        "占總母體比率(%)": 0.19
      },
      {
        "入學前畢業學校": "大成商工(私立)",
        "歷年累積入學人數": 121,
        "占總母體比率(%)": 0.18
      },
      {
        "入學前畢業學校": "鄭州成功財經學院",
        "歷年累積入學人數": 120,
        "占總母體比率(%)": 0.18
      },
      {
        "入學前畢業學校": "清傳高商(私立)",
        "歷年累積入學人數": 120,
        "占總母體比率(%)": 0.18
      },
      {
        "入學前畢業學校": "醒吾高中(私立)",
        "歷年累積入學人數": 120,
        "占總母體比率(%)": 0.18
      },
      {
        "入學前畢業學校": "玉山高中(私立)",
        "歷年累積入學人數": 114,
        "占總母體比率(%)": 0.17
      },
      {
        "入學前畢業學校": "苑裡高中(縣立)",
        "歷年累積入學人數": 114,
        "占總母體比率(%)": 0.17
      },
      {
        "入學前畢業學校": "嶺東科技大學",
        "歷年累積入學人數": 114,
        "占總母體比率(%)": 0.17
      },
      {
        "入學前畢業學校": "智光商工(私立)",
        "歷年累積入學人數": 113,
        "占總母體比率(%)": 0.17
      },
      {
        "入學前畢業學校": "台北商業大學(國立)",
        "歷年累積入學人數": 113,
        "占總母體比率(%)": 0.17
      }
    ]
  },
  {
    "id": "ds-qv-ydu-income-status",
    "name": "[QlikView 學生背景分析] 學生家庭月平均收入級距與歷年學籍終局狀態（畢業／退學／延修）統計",
    "category": "其他校務資料集",
    "academicYear": 114,
    "semester": "ALL",
    "unitName": "學生事務處／教務處（QlikView 移轉）",
    "snapshotDate": "2026-11-10",
    "blobPartitionPath": "datasets/114/ALL/ds-qv-ydu-income-status.json",
    "uploadedBy": "舊版 QlikView 系統去重移轉",
    "uploadedAt": "2026-12-04 23:36:00",
    "rowCount": 10,
    "appliedToDashboardCount": 0,
    "piiFieldsDetected": [],
    "piiValuesMasked": 0,
    "kSuppressedCells": 0,
    "previewRows": [
      {
        "家庭月平均收入級距": "100,000元以上",
        "學生結構佔比(%)": 4.49
      },
      {
        "家庭月平均收入級距": "40,000~100,000元",
        "學生結構佔比(%)": 20.13
      },
      {
        "家庭月平均收入級距": "15,000元以下",
        "學生結構佔比(%)": 23.15
      },
      {
        "家庭月平均收入級距": "15,000~25,000元",
        "學生結構佔比(%)": 24.06
      },
      {
        "家庭月平均收入級距": "25,000~40,000元",
        "學生結構佔比(%)": 28.16
      },
      {
        "學籍終局狀態": "畢業",
        "歷年累積佔比(%)": 63.55
      },
      {
        "學籍終局狀態": "退學",
        "歷年累積佔比(%)": 35.56
      },
      {
        "學籍終局狀態": "未入學",
        "歷年累積佔比(%)": 0.42
      },
      {
        "學籍終局狀態": "延修",
        "歷年累積佔比(%)": 0.29
      },
      {
        "學籍終局狀態": "休學",
        "歷年累積佔比(%)": 0.18
      }
    ]
  }
];

export const QLIK_OFFICIAL_KNOWLEDGE_DOCS: KnowledgeDocument[] = [
  {
    "id": "kb-ydu-pdf-finance-112-115",
    "title": "【校內最新財務公開 PDF】育達科大 112–114 學年度收支決算、每生平均教學成本（14.9萬）與 115 學雜費標準",
    "category": "校務評鑑與高教深耕",
    "unitName": "會計室／教務處",
    "collegeScope": null,
    "academicYear": 115,
    "tags": [
      "115學雜費",
      "近三年收入分析",
      "近三年支出分析",
      "每生平均教學成本",
      "會計室",
      "財務公開"
    ],
    "content": "資料來源：本校會計室與教務處公開 PDF 報表（《115學年度學雜費收費標準》、《2-1-1 近3年學校收入分析》、《2-1-2 近3年學校支出分析》、《2-2-2 每生平均教學成本》、《2-2-3 學雜費標準占平均每生教學成本比率》，製表日 115.11.10）。\n\n一、112–114 學年度學校總收入持續成長：\n- 全校總收入由 112 學年度 346,602,036 元 → 113 學年度 401,620,143 元 → **114 學年度大幅成長至 438,606,726 元（+9.21%）**。\n- 114 學年度收入結構：學雜費收入 241,999,097 元（55.17%）、補助及捐贈收入 122,202,770 元（27.86%）、產學合作收入 24,695,831 元（5.63%）、推廣教育收入躍升至 13,980,961 元（3.19%，較前年倍增）、財務收入 10,567,518 元（2.41%）、其他收入 25,160,549 元（5.74%）。\n\n二、112–114 學年度支出結構與教學投入：\n- 114 學年度總支出 449,908,946 元，其中**「教學研究及訓輔支出」高達 313,273,848 元（占總支出 69.63%，較 112 年增加逾 3,633 萬元）**、行政管理支出降至 17.77%（79,940,173 元）、產學合作支出 23,423,534 元（5.21%）、獎助學金支出 14,464,971 元（3.22%）。\n\n三、每生平均直接教學成本遠大於學雜費收費（114 學年度）：\n- 全校直接教學成本總額達 **407,678,992 元**：日間部每生平均教學成本 **149,224 元**、進修部 **74,612 元**。\n- 學雜費占教學成本比率：日間部科創學院 69.22%（學雜費 103,286 / 成本 149,224）、人管與休創學院 60.34%（學雜費 90,040 / 成本 149,224），證明學校對每位學生的實質教學資源投入遠超過所收學雜費。\n\n四、115 學年度最新學雜費與住宿費標準：\n- 科技創新學院：四技大一／大二註冊費合計 53,683 元、大三／大四及碩士班 53,183 元。\n- 人文管理與休閒創意學院：四技大一／大二註冊費合計 47,060 元、大三／大四及碩士班 45,860 元。\n- 住宿費：每學期 9,000 元＋冷氣電費預收 500 元（多退少補）。",
    "structuredRows": [
      {
        "收入項目": "學雜費收入",
        "112學年度(元)": 190446670,
        "112占比(%)": 54.95,
        "113學年度(元)": 208543813,
        "113占比(%)": 51.93,
        "114學年度(元)": 241999097,
        "114占比(%)": 55.17
      },
      {
        "收入項目": "推廣教育收入",
        "112學年度(元)": 8104781,
        "112占比(%)": 2.34,
        "113學年度(元)": 7654542,
        "113占比(%)": 1.91,
        "114學年度(元)": 13980961,
        "114占比(%)": 3.19
      },
      {
        "收入項目": "產學合作收入",
        "112學年度(元)": 21958943,
        "112占比(%)": 6.34,
        "113學年度(元)": 24976780,
        "113占比(%)": 6.22,
        "114學年度(元)": 24695831,
        "114占比(%)": 5.63
      },
      {
        "收入項目": "補助及捐贈收入",
        "112學年度(元)": 96689973,
        "112占比(%)": 27.9,
        "113學年度(元)": 122247802,
        "113占比(%)": 30.44,
        "114學年度(元)": 122202770,
        "114占比(%)": 27.86
      },
      {
        "收入項目": "財務收入",
        "112學年度(元)": 10383604,
        "112占比(%)": 3,
        "113學年度(元)": 10561591,
        "113占比(%)": 2.63,
        "114學年度(元)": 10567518,
        "114占比(%)": 2.41
      },
      {
        "收入項目": "其他收入",
        "112學年度(元)": 19018065,
        "112占比(%)": 5.49,
        "113學年度(元)": 27635615,
        "113占比(%)": 6.88,
        "114學年度(元)": 25160549,
        "114占比(%)": 5.74
      },
      {
        "收入項目": "附屬機構收益",
        "112學年度(元)": 0,
        "112占比(%)": 0,
        "113學年度(元)": 0,
        "113占比(%)": 0,
        "114學年度(元)": 0,
        "114占比(%)": 0
      }
    ],
    "sourceType": "FILE_IMPORT",
    "pinned": true,
    "piiMaskedCount": 0,
    "createdBy": "校內財務公開 PDF 自動解析",
    "createdAt": "2026-12-04 23:36:00",
    "updatedAt": "2026-12-04 23:36:00"
  },
  {
    "id": "kb-qv-ydu-credits-income",
    "title": "【QlikView 教學與背景實測】全校 35 系組實得學分率（平均 91.23%）、家庭經濟結構與歷年流向分析",
    "category": "IR 專題研究與摘要",
    "unitName": "教務處／學生事務處",
    "collegeScope": null,
    "academicYear": 114,
    "tags": [
      "QlikView移轉",
      "實得學分率",
      "家庭月收入",
      "弱勢助學",
      "畢業率",
      "修業成效"
    ],
    "content": "資料來源：本校 QlikView《校務研究分析.qvw》底層匯出數據（已執行 SHA-256 檔案去重）。\n\n一、全校實得學分率表現（Sum 實得學分數 / Sum 應修學分數）：\n- 全校整體平均實得學分率達 **91.23%**。\n- 研究所與進修二技表現最為穩健：資研碩專（100%）、休研碩專（100%）、幼保二技進修（99.20%）、社工二技進修（98.95%）、資研碩士班（98.00%）、行銷二技進修（97.52%）。\n- 需優先加強課業輔導（TA）之日間四技／進修學制：觀休四技進修（79.82%）、休運四技日（83.80%）、行銷四技進修（84.22%）、多遊四技日（85.97%）、資管四技進修（86.44%）、餐旅四技日（86.86%）。\n\n二、學生家庭月平均收入結構（凸顯高教深耕弱勢助學必要性）：\n- 25,000～40,000 元：28.16%\n- 15,000～25,000 元：24.06%\n- 15,000 元以下：23.15%\n- （合計月收入 2.5 萬元以下家庭占 **47.21%**，近半數學生具工讀與經濟助學需求！）\n- 40,000～100,000 元：20.13%；100,000 元以上：4.49%。",
    "structuredRows": [
      {
        "系所與學制": "資研(碩士專班)",
        "實得學分率(%)": 100,
        "樣本學生數": 49
      },
      {
        "系所與學制": "休研(碩士專班)",
        "實得學分率(%)": 100,
        "樣本學生數": 20
      },
      {
        "系所與學制": "幼保(二技進修部)",
        "實得學分率(%)": 99.2,
        "樣本學生數": 258
      },
      {
        "系所與學制": "社工(二技進修部)",
        "實得學分率(%)": 98.95,
        "樣本學生數": 291
      },
      {
        "系所與學制": "資研(碩士班)",
        "實得學分率(%)": 98,
        "樣本學生數": 21
      },
      {
        "系所與學制": "行銷(二技進修部)",
        "實得學分率(%)": 97.52,
        "樣本學生數": 160
      },
      {
        "系所與學制": "觀休(碩士專班)",
        "實得學分率(%)": 97.32,
        "樣本學生數": 29
      },
      {
        "系所與學制": "社會工作(二技進修部)",
        "實得學分率(%)": 96.67,
        "樣本學生數": 3
      },
      {
        "系所與學制": "行研(碩士專班)",
        "實得學分率(%)": 96.58,
        "樣本學生數": 60
      },
      {
        "系所與學制": "社工(四技日)",
        "實得學分率(%)": 95.98,
        "樣本學生數": 96
      },
      {
        "系所與學制": "觀休(碩士班)",
        "實得學分率(%)": 95.59,
        "樣本學生數": 29
      },
      {
        "系所與學制": "時尚(四技日)",
        "實得學分率(%)": 95.11,
        "樣本學生數": 145
      },
      {
        "系所與學制": "時尚(二技進修部)",
        "實得學分率(%)": 95.1,
        "樣本學生數": 73
      },
      {
        "系所與學制": "休管(二技進修部)",
        "實得學分率(%)": 94.56,
        "樣本學生數": 84
      },
      {
        "系所與學制": "休研(碩士班)",
        "實得學分率(%)": 94.29,
        "樣本學生數": 10
      },
      {
        "系所與學制": "應日(四技進修部)",
        "實得學分率(%)": 94.21,
        "樣本學生數": 9
      },
      {
        "系所與學制": "休管(四技進修部)",
        "實得學分率(%)": 94.2,
        "樣本學生數": 147
      },
      {
        "系所與學制": "資管(四技日)",
        "實得學分率(%)": 93.1,
        "樣本學生數": 111
      },
      {
        "系所與學制": "時尚(四技進修部)",
        "實得學分率(%)": 92.39,
        "樣本學生數": 135
      },
      {
        "系所與學制": "應日(四技日)",
        "實得學分率(%)": 92.08,
        "樣本學生數": 152
      },
      {
        "系所與學制": "物聯學程(四技日)",
        "實得學分率(%)": 91.35,
        "樣本學生數": 115
      },
      {
        "系所與學制": "幼保(四技日)",
        "實得學分率(%)": 91.34,
        "樣本學生數": 117
      },
      {
        "系所與學制": "行銷(四技日)",
        "實得學分率(%)": 90.02,
        "樣本學生數": 106
      },
      {
        "系所與學制": "餐旅(四技進修部)",
        "實得學分率(%)": 87.99,
        "樣本學生數": 147
      },
      {
        "系所與學制": "行研(碩士班)",
        "實得學分率(%)": 87.8,
        "樣本學生數": 17
      },
      {
        "系所與學制": "觀休(二技進修部)",
        "實得學分率(%)": 87.53,
        "樣本學生數": 88
      },
      {
        "系所與學制": "餐旅(四技日)",
        "實得學分率(%)": 86.86,
        "樣本學生數": 315
      },
      {
        "系所與學制": "觀休(四技日)",
        "實得學分率(%)": 86.75,
        "樣本學生數": 28
      },
      {
        "系所與學制": "資管(四技進修部)",
        "實得學分率(%)": 86.44,
        "樣本學生數": 260
      },
      {
        "系所與學制": "多遊(四技日)",
        "實得學分率(%)": 85.97,
        "樣本學生數": 130
      },
      {
        "系所與學制": "行銷(四技進修部)",
        "實得學分率(%)": 84.22,
        "樣本學生數": 140
      },
      {
        "系所與學制": "休管(四技日)",
        "實得學分率(%)": 83.85,
        "樣本學生數": 141
      },
      {
        "系所與學制": "休運(四技日)",
        "實得學分率(%)": 83.8,
        "樣本學生數": 200
      },
      {
        "系所與學制": "觀休(四技進修部)",
        "實得學分率(%)": 79.82,
        "樣本學生數": 44
      },
      {
        "系所與學制": "社會工作(四技日)",
        "實得學分率(%)": 77.5,
        "樣本學生數": 1
      }
    ],
    "sourceType": "FILE_IMPORT",
    "pinned": true,
    "piiMaskedCount": 0,
    "createdBy": "舊版 QlikView 系統去重移轉",
    "createdAt": "2026-12-04 23:36:00",
    "updatedAt": "2026-12-04 23:36:00"
  },
  {
    "id": "kb-qv-ydu-origins-channels",
    "title": "【QlikView 生源總庫實測】088–115 學年度全國 22 縣市、前 100 大來源高中職與 33 種入學管道全解析",
    "category": "IR 專題研究與摘要",
    "unitName": "招生處／校務研究暨永續發展處",
    "collegeScope": null,
    "academicYear": 114,
    "tags": [
      "QlikView移轉",
      "生源縣市",
      "入學管道",
      "君毅高中",
      "中興商工",
      "育達高中",
      "建臺高中",
      "苗栗縣",
      "115學年"
    ],
    "content": "資料來源：本校 QlikView《休退學狀況分析.qvw》與《校務研究分析.qvw》完整底層匯出表（母體 67,185 人次，已剔除 11 份重複匯出檔並與教育部 110–114 學年度資料去重銜接）。\n\n一、重點來源畢業高中職前 10 名（累積入學人數）：\n- 君毅高中（3,399 人，5.09%）、育達科大二技／碩士銜接（3,286 人，4.92%）、中興商工（3.51%）、育達高中（3.27%）、育達家商（2.97%）、建臺高中（2.23%）等竹苗桃北策略聯盟夥伴學校。\n\n二、33 種入學管道結構前 5 名：\n1. 聯合分發：22,923 人（34.12%）\n2. 獨立招生：16,453 人（24.49%）\n3. 推薦甄選（甄選入學）：7,051 人（10.49%）\n4. 轉學考：4,305 人（6.41%）\n5. 申請入學：5.23%（另有國際專修部申請入學、外國學生申請入學、新南向產學專班等近年成長主力）。\n\n三、115 學年度最新階段性本國生戶籍生源（共 652 人）：\n- 苗栗縣 453 人居冠，展現竹苗在地生源核心支撐力。",
    "structuredRows": [
      {
        "入學前畢業學校": "君毅高中(私立)",
        "歷年累積入學人數": 3399,
        "占總母體比率(%)": 5.06
      },
      {
        "入學前畢業學校": "育達科技大學",
        "歷年累積入學人數": 3286,
        "占總母體比率(%)": 4.89
      },
      {
        "入學前畢業學校": "中興商工(私立)",
        "歷年累積入學人數": 2342,
        "占總母體比率(%)": 3.49
      },
      {
        "入學前畢業學校": "育達高中(私立)",
        "歷年累積入學人數": 2183,
        "占總母體比率(%)": 3.25
      },
      {
        "入學前畢業學校": "育達家商(私立)",
        "歷年累積入學人數": 1986,
        "占總母體比率(%)": 2.96
      },
      {
        "入學前畢業學校": "建臺高中(私立)",
        "歷年累積入學人數": 1492,
        "占總母體比率(%)": 2.22
      },
      {
        "入學前畢業學校": "苗栗高商(國立)",
        "歷年累積入學人數": 1469,
        "占總母體比率(%)": 2.19
      },
      {
        "入學前畢業學校": "光復高中(私立)",
        "歷年累積入學人數": 1460,
        "占總母體比率(%)": 2.17
      },
      {
        "入學前畢業學校": "苗栗農工(國立)",
        "歷年累積入學人數": 1293,
        "占總母體比率(%)": 1.92
      },
      {
        "入學前畢業學校": "亞太創意技術學院",
        "歷年累積入學人數": 1175,
        "占總母體比率(%)": 1.75
      },
      {
        "入學前畢業學校": "大成高中(私立)",
        "歷年累積入學人數": 1111,
        "占總母體比率(%)": 1.65
      },
      {
        "入學前畢業學校": "仁德醫護管理專科學校",
        "歷年累積入學人數": 1024,
        "占總母體比率(%)": 1.52
      },
      {
        "入學前畢業學校": "忠信高中(私立)",
        "歷年累積入學人數": 1014,
        "占總母體比率(%)": 1.51
      },
      {
        "入學前畢業學校": "致用高中(私立)",
        "歷年累積入學人數": 984,
        "占總母體比率(%)": 1.46
      },
      {
        "入學前畢業學校": "育民工家(私立)",
        "歷年累積入學人數": 945,
        "占總母體比率(%)": 1.41
      },
      {
        "入學前畢業學校": "福建對外經濟貿易職業技術學院",
        "歷年累積入學人數": 793,
        "占總母體比率(%)": 1.18
      },
      {
        "入學前畢業學校": "大湖農工(國立)",
        "歷年累積入學人數": 635,
        "占總母體比率(%)": 0.95
      },
      {
        "入學前畢業學校": "新民高中(私立)",
        "歷年累積入學人數": 565,
        "占總母體比率(%)": 0.84
      },
      {
        "入學前畢業學校": "樹人女子家商(私立)",
        "歷年累積入學人數": 542,
        "占總母體比率(%)": 0.81
      },
      {
        "入學前畢業學校": "龍德家商(私立)",
        "歷年累積入學人數": 537,
        "占總母體比率(%)": 0.8
      },
      {
        "入學前畢業學校": "開南商工(私立)",
        "歷年累積入學人數": 537,
        "占總母體比率(%)": 0.8
      },
      {
        "入學前畢業學校": "世界高中(私立)",
        "歷年累積入學人數": 453,
        "占總母體比率(%)": 0.67
      },
      {
        "入學前畢業學校": "苗栗高中(國立)",
        "歷年累積入學人數": 426,
        "占總母體比率(%)": 0.63
      },
      {
        "入學前畢業學校": "聯合大學(國立)",
        "歷年累積入學人數": 414,
        "占總母體比率(%)": 0.62
      },
      {
        "入學前畢業學校": "-",
        "歷年累積入學人數": 392,
        "占總母體比率(%)": 0.58
      },
      {
        "入學前畢業學校": "新興高中(私立)",
        "歷年累積入學人數": 371,
        "占總母體比率(%)": 0.55
      },
      {
        "入學前畢業學校": "仁德醫校(私立)",
        "歷年累積入學人數": 369,
        "占總母體比率(%)": 0.55
      },
      {
        "入學前畢業學校": "永平商工(私立)",
        "歷年累積入學人數": 369,
        "占總母體比率(%)": 0.55
      },
      {
        "入學前畢業學校": "能仁家商(私立)",
        "歷年累積入學人數": 345,
        "占總母體比率(%)": 0.51
      },
      {
        "入學前畢業學校": "慈明高中(私立)",
        "歷年累積入學人數": 328,
        "占總母體比率(%)": 0.49
      }
    ],
    "sourceType": "FILE_IMPORT",
    "pinned": true,
    "piiMaskedCount": 0,
    "createdBy": "舊版 QlikView 系統去重移轉",
    "createdAt": "2026-12-04 23:36:00",
    "updatedAt": "2026-12-04 23:36:00"
  }
];

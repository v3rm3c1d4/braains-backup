
'use strict';
// ===== core portado v6: modulos originais verbatim + shim =====
globalThis.__dirname=globalThis.__dirname||'.';
const __MAP_JSON__ = {"data":{"map":{"width":35,"height":57,"tilewidth":64,"layers":[{"name":"floor","data":[3,1,1,3,3,1,3,3,3,2,3,2,1,3,1,2,4,4,2,1,3,3,4,3,4,1,4,4,4,2,4,3,3,3,1,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,6,5,6,5,1,1,1,1,1,1,1,1,1,1,2,4,4,4,2,1,1,1,1,1,1,1,1,1,1,1,17,1,1,5,5,5,5,6,5,2,3,4,1,1,1,1,1,1,1,3,4,3,2,1,2,2,2,2,1,1,1,2,1,2,2,17,5,6,5,6,6,6,5,5,6,4,3,1,2,1,2,3,2,3,1,1,1,2,2,1,1,1,2,1,1,0,0,0,0,4,17,5,6,5,6,1,6,6,6,5,6,6,5,6,5,1,2,6,5,6,1,1,3,93,93,93,93,93,93,93,93,93,93,93,93,93,1,6,5,6,6,6,5,5,5,8,7,8,8,8,8,7,7,8,6,4,1,3,93,56,93,56,93,56,93,93,93,93,93,93,93,1,6,6,6,5,6,6,5,5,8,7,370,371,371,371,372,8,8,6,1,2,1,93,93,93,93,93,93,93,93,93,93,93,93,93,1,5,1,1,5,5,5,5,5,8,8,424,425,425,425,426,8,7,6,1,4,3,1,1,1,1,1,1,1,93,93,178,178,93,93,1,5,5,5,5,6,5,5,5,7,7,7,7,8,8,7,7,8,6,3,1,1,4,1,2,1,1,1,1,178,178,178,178,178,1,1,1,5,5,5,5,6,5,17,7,7,7,8,8,8,8,7,7,6,4,2,4,1,1,1,1,1,1,1,178,178,178,178,178,1,1,1,1,1,1,1,5,6,1,8,8,7,8,8,8,8,8,7,6,3,2,1,3,1,1,1,1,2,2,2,2,2,2,1,1,1,1,1,1,1,1,5,5,1,8,7,7,8,7,8,8,7,7,6,1,1,2,3,1,1,1,1,96,96,96,96,96,1,1,1,1,0,96,340,96,96,96,96,96,8,8,7,7,7,8,8,8,8,6,3,3,2,1,1,1,1,1,13,13,13,13,96,96,96,96,96,96,96,96,96,96,96,96,96,8,7,8,7,8,7,7,8,8,6,1,3,3,1,1,1,1,340,13,13,13,13,96,96,96,96,96,96,96,96,96,96,96,96,96,7,7,8,7,8,8,8,7,7,6,4,3,2,3,1,1,1,340,13,13,13,13,96,96,96,96,96,96,96,96,96,96,96,96,96,8,8,7,7,8,8,7,7,8,6,4,1,4,4,1,1,1,1,13,13,13,13,377,96,96,96,96,96,96,96,96,96,96,96,96,8,8,7,7,7,8,7,7,8,356,4,4,2,1,1,1,1,1,13,13,13,13,377,96,96,96,96,96,96,96,96,96,96,96,96,8,8,7,7,8,7,8,7,2,4,3,4,4,2,1,1,1,1,96,96,96,96,96,96,96,96,96,96,96,96,96,370,371,372,96,8,8,8,8,7,8,7,1,1,1,2,1,3,4,1,1,1,11,11,11,11,96,96,96,96,96,96,96,96,96,96,424,425,426,96,8,8,8,370,371,372,7,1,1,1,1,3,1,1,1,1,1,11,11,11,11,96,96,96,96,96,96,96,96,96,96,96,96,96,96,7,7,8,424,425,426,7,2,2,2,1,1,3,3,1,1,1,11,11,11,11,96,96,346,348,96,96,96,96,96,96,96,96,96,96,7,7,7,8,7,8,8,8,4,2,2,3,2,4,1,1,1,11,11,11,11,96,96,96,96,96,96,96,96,96,96,96,96,96,96,5,6,5,0,7,7,8,0,4,3,1,4,4,1,1,1,1,11,11,11,11,1,1,5,6,4,1,1,377,377,377,377,377,377,1,4,2,4,7,8,7,8,4,2,3,1,4,3,4,1,1,1,11,11,11,11,1,1,5,6,2,1,1,377,377,377,377,377,377,1,3,4,4,7,1,2,1,2,1,3,4,3,3,3,1,1,1,11,11,11,11,4,2,5,6,1,1,1,377,377,377,377,377,377,1,3,2,4,1,1,2,3,4,4,2,3,2,3,2,1,1,1,11,11,11,11,4,2,6,6,3,2,1,377,377,377,377,377,377,1,1,1,2,1,1,1,2,3,4,1,4,4,1,1,1,1,1,1,93,93,4,3,4,6,6,5,1,1,1,1,340,340,340,1,1,4,2,3,1,4,1,2,3,4,1,3,3,1,1,1,1,1,1,1,1,2,3,1,2,5,6,3,1,1,1,1,1,1,1,1,1,1,1,2,4,1,2,3,4,2,1,1,1,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,57,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,86,7,357,7,357,357,357,357,357,357,357,357,357,357,357,357,357,357,357,357,357,357,357,357,357,357,357,357,357,357,357,357,357,7,7,357,1,3,2,329,330,3,1,1,3,3,2,3,3,329,330,1,2,2,2,3,2,3,1,2,2,2,1,1,2,2,4,3,4,1,3,4,1,2,329,330,4,2,4,3,3,3,4,3,329,330,2,2,1,3,2,4,3,3,2,3,2,3,1,1,2,2,1,4,2,2,4,3,2,329,330,2,4,3,4,2,2,6,47,329,330,6,5,6,5,6,5,6,3,2,3,4,3,101,101,101,101,1,1,3,1,2,3,2,329,330,1,2,4,1,1,1,6,343,344,344,345,5,101,101,101,101,16,5,6,1,1,1,101,101,101,101,3,2,3,3,2,4,1,329,330,6,5,4,1,1,5,6,101,101,101,101,5,101,97,97,101,101,101,6,2,1,4,1,101,101,101,4,2,1,2,3,1,1,329,330,6,101,101,101,101,101,101,101,101,101,101,16,101,101,101,101,101,101,16,3,3,4,1,4,1,1,1,3,1,2,4,4,4,329,330,6,101,373,374,375,101,101,101,101,101,101,16,101,101,101,101,101,101,6,1,1,2,2,2,4,2,2,4,2,2,3,4,1,329,330,6,101,400,401,402,101,47,101,101,101,101,5,6,5,6,101,101,5,6,5,6,5,2,4,3,1,4,3,2,2,1,2,1,329,330,6,101,427,428,429,101,47,101,101,101,101,101,101,101,101,101,101,101,101,101,101,5,4,3,2,2,2,1,2,1,1,2,4,329,330,6,5,6,5,6,5,6,101,6,5,6,5,6,101,101,47,6,5,47,101,101,5,1,1,2,1,4,2,1,4,1,4,2,329,330,3,2,1,5,101,101,101,101,101,101,101,5,101,101,101,101,16,101,101,101,101,1,3,3,1,3,3,1,2,4,2,4,4,329,352,356,356,356,356,101,6,101,101,101,101,101,6,101,101,101,101,5,101,101,101,101,2,1,3,4,3,3,1,3,1,3,3,4,305,357,357,357,357,357,101,47,101,101,101,101,101,6,101,101,101,101,5,101,101,101,101,6,3,3,1,2,2,2,3,1,1,3,4,1,4,2,2,2,47,101,47,101,101,97,97,97,6,97,101,101,101,5,97,97,97,97,6,1,4,4,2,4,2,3,1,1,4,3,3,1,1,4,1,6,47,47,47,4,1,2,3,6,16,15,16,16,5,15,15,15,15,6,1,2,1,4,3,4,4,2,1,2,3,1,1,2,1,4,1,2,1,2,3,4,4,2,1,1,4,4,4,4,3,2,2,1,1,2,1,2,3,2,3,1,4,2,4,1,4,1,4,3,3,3,3,2,4,1,4,1,1,4,1,3,4,2,2,2,1,1,4,1,2,1,3,3,4,3,4,2,2,3,3,2,1,2,2,3,3,2,2,3,2,3,1,2,3,3,3,2,1,2,3,3,1,4,1,2,4,3,1,4,2,4,1,2,2,3,4,2,3,3,1,1,3,4,2,4,4,1,4,2,4,4,1,1,3,2,1,3,3,2,1,1,3,1,1,4,2,3,3,1,1,4,1,1,3,1,3,3,2,4,1,1,4,2,2,1,3,4,1,4,2,3,4,4,4,2,4,2,3,4,4,1,2],"objects":null},{"name":"walls","data":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,237,239,239,151,120,120,120,120,120,119,20,19,0,20,19,0,0,0,109,111,111,111,114,0,519,142,111,110,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,147,0,0,0,19,0,0,0,0,115,0,0,0,0,0,0,0,0,138,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,147,0,0,20,0,0,0,20,0,438,0,0,0,0,0,0,0,0,138,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,147,0,19,19,19,0,20,20,0,438,0,0,0,0,0,0,0,0,138,0,0,0,0,0,0,0,0,0,0,150,0,0,0,0,0,147,0,0,0,20,0,20,0,0,141,0,0,0,0,0,0,0,0,138,0,0,0,0,0,0,0,0,0,0,147,0,0,0,118,120,146,0,0,0,0,0,0,0,0,139,111,111,111,110,0,0,0,0,138,0,0,0,0,0,0,0,0,0,0,145,120,120,120,146,0,0,0,0,0,0,0,0,0,0,138,0,0,0,138,0,0,0,0,138,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,138,0,0,0,138,0,0,0,0,138,0,0,0,0,0,0,0,280,282,282,282,282,281,0,0,0,0,280,282,490,282,281,0,0,142,140,0,0,0,138,0,109,114,0,138,0,0,0,0,0,0,0,286,0,0,0,0,307,282,282,282,282,308,0,0,0,147,0,0,0,138,0,0,0,138,0,138,0,0,138,0,0,0,0,0,0,0,516,0,0,0,0,0,0,0,0,0,0,0,0,0,147,0,0,0,138,0,142,111,137,0,138,0,0,138,0,0,0,0,0,0,0,516,0,0,0,0,0,0,0,0,0,150,0,0,0,147,0,0,0,138,0,0,0,0,0,138,0,0,138,0,0,0,0,0,0,0,312,0,0,0,0,312,0,0,0,0,148,120,120,120,146,0,0,0,115,0,0,0,0,0,136,112,111,137,0,0,0,0,0,0,0,309,0,0,0,280,308,0,0,0,0,147,0,0,0,0,0,0,0,489,0,0,0,0,0,0,115,0,0,0,0,0,0,0,0,280,284,282,282,282,311,0,0,0,0,0,124,0,0,0,0,0,0,0,0,0,0,0,0,0,0,433,0,0,0,0,0,0,0,0,309,0,0,0,0,309,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,433,0,0,0,0,0,0,0,0,309,0,0,0,0,286,0,0,0,0,0,0,0,0,0,0,0,0,0,489,0,0,0,0,0,0,433,0,0,0,0,0,0,0,0,309,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,141,0,0,0,0,0,0,141,0,0,0,0,0,0,0,0,310,282,285,0,0,280,285,0,0,313,282,283,285,0,0,313,282,282,283,113,111,111,110,0,0,0,138,0,0,0,0,0,0,0,0,309,0,0,0,0,309,0,0,0,0,0,309,0,0,0,0,0,0,309,0,0,0,138,0,0,0,138,0,0,0,0,0,0,0,0,309,0,0,0,0,309,0,0,0,0,0,309,0,0,0,0,0,0,309,0,0,0,115,518,0,518,115,0,0,0,0,0,0,0,0,309,0,0,0,0,309,0,0,0,0,0,309,0,0,0,0,0,0,309,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,309,0,0,0,0,309,0,0,0,0,0,309,0,0,0,0,0,0,309,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,307,285,490,490,313,308,0,0,0,0,0,307,282,285,490,490,490,313,308,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,118,120,120,120,120,119,0,0,0,0,0,0,0,0,0,0,0,0,0,0,118,123,0,0,151,121,120,120,120,120,119,0,0,0,0,147,0,0,0,0,147,0,0,0,0,0,0,0,0,0,0,0,0,0,0,147,0,0,0,0,147,0,0,0,0,145,120,119,0,0,145,119,0,0,0,147,0,0,0,0,0,0,0,0,118,123,519,0,519,151,146,0,0,0,0,147,0,0,0,0,0,0,147,0,0,0,147,0,0,0,147,0,0,0,0,0,0,0,0,147,0,0,0,0,0,0,0,0,0,0,147,0,0,0,0,0,0,147,0,0,0,145,123,0,151,146,0,0,0,0,0,0,0,0,147,0,0,0,0,0,0,0,0,0,0,147,0,0,0,0,0,0,147,0,0,0,0,0,0,237,0,0,0,0,0,0,0,0,0,147,0,0,0,0,0,150,0,0,0,0,145,120,120,123,0,0,151,122,120,120,119,0,0,0,239,0,0,0,0,0,0,0,0,0,147,0,0,0,0,0,147,0,0,0,0,0,0,0,0,0,0,0,0,0,0,147,0,0,0,0,0,0,0,0,0,0,0,0,0,145,120,120,121,120,120,146,0,118,120,120,121,123,0,0,151,121,120,123,0,0,124,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,124,0,0,0,0,124,0,0,147,0,0,0,0,147,0,0,0,0,491,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,118,123,0,0,0,0,147,0,0,0,0,147,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,147,0,0,0,0,0,147,0,0,0,0,147,0,0,0,0,150,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,150,0,147,0,0,0,0,0,147,0,0,0,0,147,0,0,0,0,147,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,145,120,122,123,518,518,518,151,122,120,120,120,120,122,120,120,120,120,146,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"objects":null},{"name":"trees","data":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,181,182,0,0,181,182,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,208,209,0,0,208,209,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,181,182,0,0,0,181,182,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,208,209,0,0,0,208,209,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,181,182,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,208,209,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,181,182,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,208,209,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,181,182,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,208,209,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,181,182,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,208,209,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,181,182,0,181,182,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,208,209,0,208,209,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,181,182,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,208,209,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"objects":null},{"name":"debris","data":null,"objects":[{"igeId":"3bfea10a","gid":129,"name":"","id":2,"type":"","visible":1,"rotation":"0","width":56,"height":56,"y":1002.24242424242,"x":798.121212121212},{"igeId":"2bcd96b5","gid":129,"name":"","id":3,"type":"","visible":1,"rotation":"0","width":56,"height":56,"y":958.30303030303,"x":997.09090909091},{"igeId":"2a9e5a4a","y":617.212121212121,"x":913.818181818182,"width":58,"visible":1,"type":"","rotation":"0","name":"","id":5,"height":58,"gid":129},{"igeId":"20cf9305","gid":129,"name":"","id":6,"type":"","visible":1,"rotation":"0","width":56,"height":56,"y":614.30303030303,"x":571.878787878787},{"igeId":"1d83ac2f","gid":129,"name":"","id":7,"type":"","visible":1,"rotation":"0","width":58,"height":58,"y":482.606060606061,"x":277.454545454545},{"igeId":"2df890a5","gid":296,"name":"","id":15,"type":"","visible":1,"rotation":-268.588008391829,"width":56,"height":56,"y":1524.31210068815,"x":266.798241721091},{"igeId":"27e22a1f","gid":323,"name":"","id":17,"type":"","visible":1,"rotation":-270.726010380653,"width":56,"height":56,"y":1600.3474327218,"x":273.294068801736},{"igeId":"3e4b45b8","y":770.727272727273,"x":1152.12121212121,"width":60,"visible":1,"type":"","rotation":"0","name":"","id":28,"height":60,"gid":186},{"igeId":"2bb84562","y":749.515151515152,"x":1333.9393939394,"width":60,"visible":1,"type":"","rotation":"0","name":"","id":30,"height":60,"gid":183},{"igeId":"32f74c59","gid":129,"name":"","id":34,"type":"","visible":1,"rotation":"0","width":58,"height":58,"y":1207.21212121212,"x":1974.78787878788},{"igeId":"343c46ef","y":1372.84848484848,"x":2009.21212121212,"width":58,"visible":1,"type":"","rotation":"0","name":"","id":37,"height":58,"gid":129},{"igeId":"2d32a546","gid":129,"name":"","id":40,"type":"","visible":1,"rotation":"0","width":88,"height":88,"y":1334.18181818182,"x":1920.48484848485},{"igeId":"33b67c18","y":268.727272727272,"x":1277.45454545454,"width":58,"visible":1,"type":"","rotation":"0","name":"","id":45,"height":58,"gid":129},{"igeId":"2cfca8a2","gid":129,"name":"","id":68,"type":"","visible":1,"rotation":"0","width":56,"height":56,"y":832.545454545455,"x":1526.78787878788},{"igeId":"3535f212","gid":548,"name":"","id":82,"type":"","visible":1,"rotation":"0","width":164,"height":55,"y":1346,"x":1196},{"igeId":"268ea35a","y":1579.23889739663,"x":1065.6846510344,"width":125.761102603369,"visible":true,"type":"","rotation":90,"name":"","id":84,"height":197.315348965598,"gid":544},{"igeId":"3a7228e1","gid":545,"name":"","id":86,"type":"","visible":1,"rotation":-345.283256896096,"width":120,"height":180,"y":989.456494299477,"x":450.563640340225},{"igeId":"2f2cefab","y":1170,"x":998,"width":120,"visible":1,"type":"","rotation":"0","name":"fishtank","id":87,"height":58,"gid":541},{"igeId":"c0d51cbf","gid":543,"name":"bedroom sofa","id":88,"type":"","visible":1,"rotation":329.601651148644,"width":128,"height":56,"y":1662.33364496788,"x":1211.44811779585},{"igeId":"1ff96f75","gid":542,"name":"plasma tv","id":89,"type":"","visible":1,"rotation":180,"width":128,"height":56,"y":889.0303030303,"x":455.45454545455},{"igeId":"3c5b9908","gid":129,"name":"","id":92,"type":"","visible":1,"rotation":"0","width":56,"height":56,"y":2582,"x":1858},{"igeId":"3e1f4682","y":2868,"x":1022,"width":54,"visible":true,"type":"","rotation":270,"name":"","id":96,"height":56,"gid":450},{"igeId":"25c88020","y":2806,"x":956,"width":56,"visible":true,"type":"","rotation":0,"name":"","id":100,"height":56,"gid":538},{"igeId":"3600f4d4","y":2785,"x":1141.26315789474,"width":79.4736842105263,"visible":true,"type":"","rotation":0,"name":"","id":102,"height":151,"gid":544},{"igeId":"1f89a7fe","y":3216.33333333333,"x":1160,"width":74,"visible":1,"type":"","rotation":"0","name":"","id":103,"height":165,"gid":545},{"igeId":"362284f3","y":3248,"x":1478,"width":120,"visible":1,"type":"","rotation":"0","name":"","id":104,"height":58,"gid":541},{"igeId":"3229cfef","gid":542,"name":"","id":105,"type":"","visible":1,"rotation":97.1168244500252,"width":128,"height":56,"y":2737.67593451232,"x":419.365755820241},{"igeId":"2b694257","gid":543,"name":"","id":106,"type":"","visible":1,"rotation":-85.3549096688776,"width":128,"height":56,"y":2920.3812559919,"x":672.711960859092},{"igeId":"1471be30","gid":296,"name":"","id":109,"type":"","visible":1,"rotation":"0","width":56,"height":56,"y":3256,"x":950},{"igeId":"289601d9","gid":323,"name":"","id":110,"type":"","visible":1,"rotation":"0","width":56,"height":56,"y":3258,"x":882},{"igeId":"2c232da0","gid":321,"name":"","id":111,"type":"","visible":1,"rotation":"0","width":132,"height":56,"y":3260,"x":741.333333333333},{"igeId":"20821877","gid":546,"name":"","id":112,"type":"","visible":1,"rotation":96.9994196294346,"width":180.089431367388,"height":60.029810455796,"y":2986.637757437,"x":1564.48556200932},{"x":1388,"y":2700,"height":58,"width":58,"rotation":"0","visible":1,"type":"","id":113,"name":"","gid":129,"igeId":"2a0b6d56"},{"igeId":"3e26d2d4","y":2821.33333333333,"x":1372.66666666667,"width":81.3333333333335,"visible":true,"type":"","rotation":0,"name":"","id":114,"height":81.3333333333335,"gid":129},{"igeId":"46faeb1b","y":2878,"x":824,"width":56,"visible":true,"type":"","rotation":0,"name":"","id":115,"height":56,"gid":129},{"igeId":"273330e7","gid":129,"name":"","id":116,"type":"","visible":1,"rotation":"0","width":56,"height":56,"y":3148,"x":928},{"x":976,"y":2466,"height":58,"width":58,"rotation":"0","visible":1,"type":"","id":117,"name":"","gid":129,"igeId":"33f5a676"},{"igeId":"201243e0","gid":129,"name":"","id":118,"type":"","visible":1,"rotation":"0","width":56,"height":56,"y":2532,"x":584},{"igeId":"2a21663c","y":1802,"x":1424,"width":108,"visible":true,"type":"","rotation":0,"name":"","id":120,"height":108,"gid":129},{"x":1496,"y":1664,"height":62,"width":62,"rotation":"0","visible":1,"type":"","id":121,"name":"","gid":129,"igeId":"189888b9"},{"igeId":"1caa1576","gid":129,"name":"","id":122,"type":"","visible":1,"rotation":"0","width":56,"height":56,"y":2656,"x":1800},{"igeId":"27facc9a","y":3118.65675791988,"x":1347.91985567675,"width":51.4885228070711,"visible":true,"type":"","rotation":255.182552823253,"name":"","id":124,"height":56.5526556108357,"gid":531},{"igeId":"25d4b1a0","y":680.871615941446,"x":1844.55377734157,"width":89.606060606061,"visible":true,"type":"","rotation":337.02645179434,"name":"","id":128,"height":150,"gid":456},{"igeId":"2cf22007","gid":529,"name":"","id":129,"type":"","visible":1,"rotation":110.924501744921,"width":56,"height":56,"y":391.348609030901,"x":1729.5387402053},{"igeId":"23019df6","gid":529,"name":"","id":131,"type":"","visible":1,"rotation":66.5611312248377,"width":56,"height":56,"y":680.03579943147,"x":1761.91182761149},{"igeId":"3200dd5d","gid":529,"name":"","id":133,"type":"","visible":1,"rotation":-109.286656838879,"width":56,"height":56,"y":446.301332505478,"x":1910.77351956109},{"igeId":"34aa83df","gid":529,"name":"","id":135,"type":"","visible":1,"rotation":-90.4896955931292,"width":56,"height":56,"y":529.392003624896,"x":1952.27232552648},{"igeId":"3551c7d6","gid":321,"name":"","id":149,"type":"","visible":1,"rotation":"0","width":128,"height":56,"y":1703.27272727273,"x":352.36346969697},{"igeId":"3166bb54","gid":549,"name":"","id":150,"type":"","visible":1,"rotation":-270.841725076114,"width":180,"height":240,"y":332.032883730585,"x":527.635094923629},{"igeId":"20b87801","y":1993.63660794595,"x":1201.67803956695,"width":173.81856723453,"visible":true,"type":"","rotation":-446.051236638096,"name":"","id":151,"height":331.755969856125,"gid":550},{"igeId":"24afd4a3","y":1336,"x":383.333333333333,"width":58,"visible":1,"type":"","rotation":"0","name":"","id":153,"height":58,"gid":538},{"igeId":"356bbf60","gid":530,"name":"","id":154,"type":"","visible":1,"rotation":94.2678933002908,"width":56,"height":56,"y":1271.04063197553,"x":311.136840497446},{"igeId":"2aa296d3","gid":129,"name":"","id":156,"type":"","visible":1,"rotation":"0","width":56,"height":56,"y":1556,"x":1263}]}]}}};
const __modules = {}; const __cache = {};
function __define(name, fn){ __modules[name]=fn; }
function __require(name){
  const base = String(name).split('/').pop();
  if(base==='fs') return {readFileSync:()=>JSON.stringify(__MAP_JSON__), writeFileSync:()=>{throw new Error('fs indisponivel na build')}, existsSync:()=>false};
  if(base==='path') return {join:(...a)=>a.join('/')};
  if(base==='crypto') return {createHash:()=>({update(){return this},digest:()=>'stub'})};
  if(__cache[base]) return __cache[base].exports;
  const m = {exports:{}}; __cache[base]=m;
  __modules[base](m, m.exports, __require);
  return m.exports;
}
__define("etapa5_box_transport_env.js", function(module,exports,require){
// Etapa 5 — Laboratório de transporte de caixa (Braains.io Two Houses clássico)
// Física simplificada e documentada, consistente com valores do JSON 2018:
//  - Humano: corpo 40x40 (aprox. círculo r=20), Speed=140, linearDamping=5,
//    density=3, friction=0.01, restitution=0.01, gravidade 0.
//  - Taco: corpo 12x42 soldado na frente (unitAnchor y=30); aqui modelado como
//    ponta de empurrão a 30px à frente do centro, raio 6. Sem colisão com parede
//    (walls=false no body selected; experiência clássica do usuário).
//  - Caixa/debris: 56x56 (tamanho dos debris do mapa), empurrável, damping alto.
//    bodyType exato dos debris é lacuna do JSON — valor aqui é do laboratório,
//    não alegado como original.
// Integração: dt=1/60, velocidade do agente converge p/ desejada com
// fator 1-exp(-linearDamping*dt). Colisão agente-caixa: resolução de
// penetração + transferência de velocidade ao longo da normal.
'use strict';

function mulberry32(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

const ARENA={w:900,h:640};
const HUMAN={r:20,speed:140,linearDamping:5,density:3};
const BOX={half:28,linearDamping:4.5};
const BAT={reach:30,r:6};

function makeScenario(level,seed){
  const rnd=mulberry32(seed*7919+level*104729);
  const walls=[]; // {x,y,w,h} AABB, centro
  let box,dest,agent;
  if(level===1){ // 1 caixa, caminho livre, destino próximo
    box={x:380+rnd()*140,y:260+rnd()*120};
    const ang=rnd()*Math.PI*2,d=190+rnd()*90;
    dest={x:clamp(box.x+Math.cos(ang)*d,80,ARENA.w-80),y:clamp(box.y+Math.sin(ang)*d,80,ARENA.h-80)};
    const aa=rnd()*Math.PI*2;
    agent={x:clamp(box.x+Math.cos(aa)*170,50,ARENA.w-50),y:clamp(box.y+Math.sin(aa)*170,50,ARENA.h-50)};
  }else if(level===2){ // ângulos variados, destino mais longe
    box={x:250+rnd()*400,y:170+rnd()*300};
    const ang=rnd()*Math.PI*2,d=320+rnd()*160;
    dest={x:clamp(box.x+Math.cos(ang)*d,80,ARENA.w-80),y:clamp(box.y+Math.sin(ang)*d,80,ARENA.h-80)};
    const aa=rnd()*Math.PI*2,ad=140+rnd()*160;
    agent={x:clamp(box.x+Math.cos(aa)*ad,50,ARENA.w-50),y:clamp(box.y+Math.sin(aa)*ad,50,ARENA.h-50)};
  }else{ // nível 3: parede com passagem (corredor), caixa de um lado, destino do outro
    const gapY=170+rnd()*300,gapH=150;
    walls.push({x:450,y:(gapY-gapH/2)/2,w:24,h:gapY-gapH/2});
    walls.push({x:450,y:(gapY+gapH/2+ARENA.h)/2,w:24,h:ARENA.h-(gapY+gapH/2)});
    walls.push({x:250+rnd()*80,y:120+rnd()*80,w:90,h:24});
    walls.push({x:600+rnd()*80,y:440+rnd()*80,w:90,h:24});
    box={x:190+rnd()*130,y:220+rnd()*200};
    dest={x:640+rnd()*150,y:clamp(gapY+(rnd()-0.5)*260,90,ARENA.h-90)};
    agent={x:90+rnd()*80,y:clamp(box.y+(rnd()-0.5)*220,60,ARENA.h-60)};
    return {level,seed,walls,gap:{x:450,y:gapY},box,dest,agent};
  }
  return {level,seed,walls,gap:null,box,dest,agent};
}

class Env{
  constructor(scenario){
    this.s=scenario;this.t=0;this.dt=1/60;
    this.agent={x:scenario.agent.x,y:scenario.agent.y,vx:0,vy:0,face:0};
    this.box={x:scenario.box.x,y:scenario.box.y,vx:0,vy:0};
    this.dest=scenario.dest;this.walls=scenario.walls;
    this.collisions=0;this.pathLen=0;this.boxPathLen=0;
    this.initBoxDist=dist(this.box,this.dest);
  }
  // comando: {vx,vy} velocidade desejada (px/s), face = ângulo encarado
  step(cmd){
    const dt=this.dt,a=this.agent,b=this.box;
    const k=1-Math.exp(-HUMAN.linearDamping*dt);
    a.vx+=(cmd.vx-a.vx)*k; a.vy+=(cmd.vy-a.vy)*k;
    a.face=cmd.face;
    const px=a.x,py=a.y;
    a.x+=a.vx*dt; a.y+=a.vy*dt;
    this.pathLen+=Math.hypot(a.x-px,a.y-py);
    // paredes da arena + obstáculos (só corpo do agente; taco atravessa)
    a.x=clamp(a.x,HUMAN.r,ARENA.w-HUMAN.r); a.y=clamp(a.y,HUMAN.r,ARENA.h-HUMAN.r);
    for(const w of this.walls) this.collideCircleAABB(a,HUMAN.r,w,true);
    // caixa: damping + integração
    const bk=Math.exp(-BOX.linearDamping*dt);
    b.vx*=bk;b.vy*=bk;
    const bx=b.x,by=b.y;
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    this.boxPathLen+=Math.hypot(b.x-bx,b.y-by);
    b.x=clamp(b.x,BOX.half,ARENA.w-BOX.half); b.y=clamp(b.y,BOX.half,ARENA.h-BOX.half);
    for(const w of this.walls) this.collideBoxAABB(w);
    // empurrão: corpo e ponta do taco
    this.pushContact(a.x,a.y,HUMAN.r,1.0);
    const tip={x:a.x+Math.cos(a.face)*BAT.reach,y:a.y+Math.sin(a.face)*BAT.reach};
    this.pushContact(tip.x,tip.y,BAT.r,0.85);
    this.t+=dt;
  }
  collideCircleAABB(c,r,w,count){
    const nx=clamp(c.x,w.x-w.w/2,w.x+w.w/2),ny=clamp(c.y,w.y-w.h/2,w.y+w.h/2);
    let dx=c.x-nx,dy=c.y-ny;const d2=dx*dx+dy*dy;
    if(d2<r*r){
      if(count&&!w._touch){this.collisions++;w._touch=true;} if(d2>=r*r)w._touch=false;
      if(d2<1e-6){dx=0;dy=-1;}
      const d=Math.sqrt(d2)||1,pen=r-d;
      c.x+=dx/d*pen;c.y+=dy/d*pen;
      const vn=c.vx*dx/d+c.vy*dy/d;
      if(vn<0){c.vx-=vn*dx/d;c.vy-=vn*dy/d;}
    }
  }
  collideBoxAABB(w){ if(!((BOX.half+w.w/2)-Math.abs(this.box.x-w.x)>0&&(BOX.half+w.h/2)-Math.abs(this.box.y-w.y)>0))w._btouch=false;
    const b=this.box;
    const ox=(BOX.half+w.w/2)-Math.abs(b.x-w.x), oy=(BOX.half+w.h/2)-Math.abs(b.y-w.y);
    if(ox>0&&oy>0){
      if(!w._btouch){this.collisions++;w._btouch=true;}
      if(ox<oy){b.x+= (b.x<w.x?-ox:ox); if((b.x<w.x&&b.vx>0)||(b.x>=w.x&&b.vx<0))b.vx=0;}
      else{b.y+=(b.y<w.y?-oy:oy); if((b.y<w.y&&b.vy>0)||(b.y>=w.y&&b.vy<0))b.vy=0;}
    }
  }
  pushContact(cx,cy,r,strength){
    const b=this.box,a=this.agent;
    const nx=clamp(cx,b.x-BOX.half,b.x+BOX.half),ny=clamp(cy,b.y-BOX.half,b.y+BOX.half);
    let dx=nx-cx,dy=ny-cy;const d=Math.hypot(dx,dy);
    if(d<r){
      if(d<1e-6){dx=Math.cos(a.face);dy=Math.sin(a.face);}
      const ux=dx/(d||1),uy=dy/(d||1);
      // velocidade do agente ao longo da normal empurra a caixa
      const vn=a.vx*ux+a.vy*uy;
      if(vn>0){
        const target=vn*strength;
        const cur=b.vx*ux+b.vy*uy;
        if(target>cur){b.vx+=(target-cur)*ux;b.vy+=(target-cur)*uy;}
      }
      // agente não atravessa a caixa pelo corpo
      if(r===HUMAN.r){a.x-=ux*(r-d);a.y-=uy*(r-d);}
    }
  }
  boxDist(){return dist(this.box,this.dest);}
  success(){return this.boxDist()<=42;} // centro da caixa dentro do raio do destino
}
module.exports={mulberry32,clamp,dist,ARENA,HUMAN,BOX,BAT,makeScenario,Env};

});
__define("etapa5_box_transport_agent.js", function(module,exports,require){
// Controlador parametrizado de transporte de caixa (Etapa 5).
// Estados: aproximar -> alinhar atrás -> empurrar -> corrigir -> anti-travamento.
// Parâmetros são os "pesos" otimizados pelo algoritmo evolutivo.
'use strict';
const {clamp,dist,HUMAN,BOX}=require('./etapa5_box_transport_env.js');

const PARAM_SPEC={
  alignTol:      {min:0.08,max:0.9, def:0.45}, // rad: tolerância p/ começar a empurrar
  approachDist:  {min:46,  max:110, def:78},   // distância do centro da caixa ao ponto de empurrão
  pushSpeed:     {min:0.35,max:1.0, def:0.62}, // fração de Speed 140 ao empurrar
  moveSpeed:     {min:0.5, max:1.0, def:0.85}, // fração ao se posicionar
  correctionGain:{min:0,   max:3.0, def:0.8},  // correção lateral durante empurrão
  repositionDist:{min:20,  max:120, def:55},   // erro lateral que força realinhar
  stuckTime:     {min:0.5, max:4.0, def:2.2},  // s sem progresso da caixa = travado
  orbitGain:     {min:0,   max:2.5, def:0.7},  // desvio tangencial ao contornar a caixa
  backoffTime:   {min:0.1, max:1.5, def:0.6},  // s recuando no anti-travamento
  sideBias:      {min:-1,  max:1,   def:0},    // preferência de lado ao realinhar
  waypointMargin:{min:0,   max:90,  def:25},   // margem no ponto da passagem (nível 3)
  slowNear:      {min:40,  max:220, def:110},  // desacelerar empurrão perto do destino
};
function defaultParams(){const p={};for(const k in PARAM_SPEC)p[k]=PARAM_SPEC[k].def;return p;}
function clampParams(p){const q={};for(const k in PARAM_SPEC)q[k]=clamp(p[k]??PARAM_SPEC[k].def,PARAM_SPEC[k].min,PARAM_SPEC[k].max);return q;}

class Agent{
  constructor(params){this.p=clampParams(params);this.reset();}
  reset(){this.state='align';this.stuckTimer=0;this.backoff=0;this.lastBox=null;this.stuckEvents=0;this.side=1;this.repositions=0;}
  // observação: env (arena conhecida do laboratório; percepção real é etapa posterior)
  act(env){
    const p=this.p,a=env.agent,b=env.box;
    // destino intermediário: passagem da parede se o caminho caixa->destino cruza a parede
    let target=env.dest;
    if(env.s.gap && ((b.x<450&&env.dest.x>450)||(b.x>450&&env.dest.x<450))){
      if(Math.abs(b.x-450)>70) target={x:450+(b.x<450?-p.waypointMargin:p.waypointMargin)*0,y:env.s.gap.y};
      else target={x:450+(env.dest.x>450?90:-90),y:env.s.gap.y};
    }
    let dx=target.x-b.x,dy=target.y-b.y;const dl=Math.hypot(dx,dy)||1;dx/=dl;dy/=dl;
    const pushPoint={x:b.x-dx*p.approachDist,y:b.y-dy*p.approachDist};
    const toAgent={x:a.x-b.x,y:a.y-b.y};
    const alignErr=Math.abs(Math.atan2(toAgent.y,toAgent.x)-Math.atan2(-dy,-dx));
    const alignErrN=Math.min(alignErr,Math.PI*2-alignErr);
    const lateral=Math.abs((a.x-pushPoint.x)*(-dy)+(a.y-pushPoint.y)*(dx));
    // progresso da caixa p/ anti-travamento
    if(this.lastBox && this.state==='push'){
      if(dist(b,this.lastBox)<0.6) this.stuckTimer+=env.dt; else {this.stuckTimer=0;this.lastBox={x:b.x,y:b.y};}
    } else this.lastBox={x:b.x,y:b.y};
    if(this.stuckTimer>p.stuckTime && this.state==='push'){
      this.state='backoff';this.backoff=p.backoffTime;this.stuckTimer=0;this.stuckEvents++;
      this.side=(p.sideBias>=0?1:-1)*(this.stuckEvents%2?1:-1);
    }
    let vx=0,vy=0,face=Math.atan2(dy,dx);
    if(this.state==='backoff'){
      this.backoff-=env.dt;
      const bx=-dx+(-dy)*this.side*0.8, by=-dy+(dx)*this.side*0.8;
      const bl=Math.hypot(bx,by)||1;
      vx=bx/bl*HUMAN.speed*p.moveSpeed; vy=by/bl*HUMAN.speed*p.moveSpeed;
      if(this.backoff<=0){this.state='align';this.repositions++;}
    }else if(this.state==='align'){
      // ir ao ponto de empurrão contornando a caixa
      let tx=pushPoint.x-a.x, ty=pushPoint.y-a.y;
      const td=Math.hypot(tx,ty);
      // desvio tangencial se o caminho passa pela caixa
      const toBox={x:b.x-a.x,y:b.y-a.y},bd=Math.hypot(toBox.x,toBox.y)||1;
      const ahead=(tx*toBox.x+ty*toBox.y)/(bd*(td||1));
      if(ahead>0.55 && bd<170){
        const s=this.side;
        tx+=(-toBox.y/bd)*p.orbitGain*140*s; ty+=(toBox.x/bd)*p.orbitGain*140*s;
      }
      const tl=Math.hypot(tx,ty)||1;
      const sp=HUMAN.speed*p.moveSpeed*Math.min(1,td/60+0.25);
      vx=tx/tl*sp; vy=ty/tl*sp;
      face=Math.atan2(b.y-a.y,b.x-a.x);
      if(td<26 && alignErrN<p.alignTol) this.state='push';
      else if(td<14) this.state='push';
    }else{ // push
      const remaining=dist(b,env.dest);
      const slow=clamp(remaining/p.slowNear,0.35,1);
      // ponto-alvo do agente: atrás da caixa, avançando na direção
      const gx=pushPoint.x+dx*30, gy=pushPoint.y+dy*30;
      let tx=gx-a.x, ty=gy-a.y;
      // correção lateral proporcional ao desvio do eixo
      const lat=(a.x-pushPoint.x)*(-dy)+(a.y-pushPoint.y)*(dx);
      tx+=(-dy)*(-lat)*p.correctionGain*0.4; ty+=(dx)*(-lat)*p.correctionGain*0.4;
      const tl=Math.hypot(tx,ty)||1;
      const sp=HUMAN.speed*p.pushSpeed*slow;
      vx=tx/tl*Math.max(sp,Math.hypot(tx,ty)*2.2); vy=ty/tl*Math.max(sp,Math.hypot(tx,ty)*2.2);
      const cap=HUMAN.speed;const vl=Math.hypot(vx,vy);
      if(vl>cap){vx*=cap/vl;vy*=cap/vl;}
      face=Math.atan2(dy,dx);
      if(lateral>p.repositionDist && alignErrN>p.alignTol){this.state='align';this.repositions++;}
    }
    return {vx,vy,face};
  }
}
module.exports={PARAM_SPEC,defaultParams,clampParams,Agent};

});
__define("etapa5_frenteB_nivel4.js", function(module,exports,require){
// Frente B (Resp24): nivel 4 laboratorio isolado no mapa real Two Houses 2018.
// Geometria/debris/colisoes reais do JSON 2018 (walls gid!=0 = AABB 64px;
// demais debris = obstaculos estaticos 56/58px). Destino = tile interior
// logo apos a entrada da casa mais proxima (BFS em tiles livres desde a borda).
// Baseline: agente v2 SEM modificacoes, sem rota privilegiada (gap=null,
// alvo direto = destino). Fisica simplificada de laboratorio (mesmas
// constantes etapa5), NAO Box2D, NAO integrado a build. Limite 120s/episodio
// (mapa 2240x3648, Speed140). Sucesso: centro da caixa <=42px do destino.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {Agent}=require('./etapa5_box_transport_agent.js');
const {mulberry32,clamp,dist,HUMAN,BOX,BAT}=require('./etapa5_box_transport_env.js');
const JSON_PATH=path.join(__dirname,'..','recuperados','originais_usuario','iogamemaker-20180712-api-game-client-5a7fd59b.json');
const raw=fs.readFileSync(JSON_PATH);
const map=JSON.parse(raw).data.map;
const W=map.width,H=map.height,T=map.tilewidth; // 35x57, 64
const layer=n=>map.layers.find(l=>l.name===n);
const wallsData=layer('walls').data, debris=layer('debris').objects;
const solid=(x,y)=>x<0||y<0||x>=W||y>=H||wallsData[y*W+x]!==0;
// BFS tiles livres desde a borda = exterior; livre nao alcancado = interior
const bfs=new Int32Array(W*H).fill(-1); const q=[];
for(let x=0;x<W;x++)for(const y of [0,H-1])if(!solid(x,y)&&bfs[y*W+x]<0){bfs[y*W+x]=0;q.push([x,y]);}
for(let y=0;y<H;y++)for(const x of [0,W-1])if(!solid(x,y)&&bfs[y*W+x]<0){bfs[y*W+x]=0;q.push([x,y]);}
while(q.length){const [x,y]=q.shift();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;
  if(nx>=0&&ny>=0&&nx<W&&ny<H&&!solid(nx,ny)&&bfs[ny*W+nx]<0){bfs[ny*W+nx]=bfs[y*W+x]+1;q.push([nx,ny]);}}}
// entradas: tile livre exterior adjacente a interior? Interior so liga ao exterior
// por aberturas (portas) onde nao ha wall: logo BFS atravessa a porta e o interior
// tem bfs alto. Entrada = tile com gradiente: interior profundo comeco = tiles cujo
// bfs e minimo local dentro de regiao cercada. Aproximacao documentada: destino =
// centro do tile livre com bfs>=6 mais proximo da caixa (dentro da casa, apos entrada).
const wallAABBs=[];
for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(wallsData[y*W+x]!==0)
  wallAABBs.push({x:x*T+T/2,y:y*T+T/2,w:T,h:T});
function destFor(box){
  let best=null,bd=1e18;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(solid(x,y)||bfs[y*W+x]<6)continue;
    // exige cercado: >=3 vizinhos (8-dir) solidos ou bfs>=6 (interior, nao rua)
    let enc=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;
      const nx=x+dx,ny=y+dy; if(solid(nx,ny)||(nx>=0&&ny>=0&&nx<W&&ny<H&&bfs[ny*W+nx]>=6))enc++;}
    if(enc<6)continue;
    const c={x:x*T+T/2,y:y*T+T/2},d=dist(c,box);
    if(d<bd){bd=d;best={...c,tile:[x,y],bfs:bfs[y*W+x]};}
  }
  return best;
}
class EnvB{
  constructor(boxObj,dest,agentPos,obstacles){
    this.s={gap:null};this.t=0;this.dt=1/60;
    this.agent={x:agentPos.x,y:agentPos.y,vx:0,vy:0,face:0};
    this.box={x:boxObj.x+boxObj.width/2,y:boxObj.y+boxObj.height/2,vx:0,vy:0};
    this.dest=dest;this.walls=obstacles;this.collisions=0;this.pathLen=0;
    this.initBoxDist=dist(this.box,dest);
  }
  near(p,r){return this.walls.filter(w=>Math.abs(w.x-p.x)<r+w.w/2&&Math.abs(w.y-p.y)<r+w.h/2);}
  step(cmd){
    const dt=this.dt,a=this.agent,b=this.box;
    const k=1-Math.exp(-HUMAN.linearDamping*dt);
    a.vx+=(cmd.vx-a.vx)*k;a.vy+=(cmd.vy-a.vy)*k;a.face=cmd.face;
    const px=a.x,py=a.y;a.x+=a.vx*dt;a.y+=a.vy*dt;
    this.pathLen+=Math.hypot(a.x-px,a.y-py);
    a.x=clamp(a.x,HUMAN.r,W*T-HUMAN.r);a.y=clamp(a.y,HUMAN.r,H*T-HUMAN.r);
    for(const w of this.near(a,80)){ // circulo-AABB (mesma resolucao do env etapa5)
      const nx=clamp(a.x,w.x-w.w/2,w.x+w.w/2),ny=clamp(a.y,w.y-w.h/2,w.y+w.h/2);
      let dx=a.x-nx,dy=a.y-ny;const d2=dx*dx+dy*dy;
      if(d2<HUMAN.r*HUMAN.r){if(!w._t){this.collisions++;w._t=true;}
        if(d2<1e-6){dx=0;dy=-1;}const d=Math.sqrt(d2)||1,pen=HUMAN.r-d;
        a.x+=dx/d*pen;a.y+=dy/d*pen;
        const vn=a.vx*dx/d+a.vy*dy/d;if(vn<0){a.vx-=vn*dx/d;a.vy-=vn*dy/d;}}
      else w._t=false;
    }
    const bk=Math.exp(-BOX.linearDamping*dt);b.vx*=bk;b.vy*=bk;
    b.x+=b.vx*dt;b.y+=b.vy*dt;
    b.x=clamp(b.x,BOX.half,W*T-BOX.half);b.y=clamp(b.y,BOX.half,H*T-BOX.half);
    for(const w of this.near(b,90)){
      const ox=(BOX.half+w.w/2)-Math.abs(b.x-w.x),oy=(BOX.half+w.h/2)-Math.abs(b.y-w.y);
      if(ox>0&&oy>0){if(!w._bt){this.collisions++;w._bt=true;}
        if(ox<oy){b.x+=(b.x<w.x?-ox:ox);b.vx=0;}else{b.y+=(b.y<w.y?-oy:oy);b.vy=0;}}
      else w._bt=false;
    }
    for(const [cx,cy,r,str] of [[a.x,a.y,HUMAN.r,1.0],
        [a.x+Math.cos(a.face)*BAT.reach,a.y+Math.sin(a.face)*BAT.reach,BAT.r,0.85]]){
      const nx=clamp(cx,b.x-BOX.half,b.x+BOX.half),ny=clamp(cy,b.y-BOX.half,b.y+BOX.half);
      let dx=nx-cx,dy=ny-cy;const d=Math.hypot(dx,dy);
      if(d<r){if(d<1e-6){dx=Math.cos(a.face);dy=Math.sin(a.face);}
        const ux=dx/(d||1),uy=dy/(d||1),vn=a.vx*ux+a.vy*uy;
        if(vn>0){const tg=vn*str,cur=b.vx*ux+b.vy*uy;
          if(tg>cur){b.vx+=(tg-cur)*ux;b.vy+=(tg-cur)*uy;}}
        if(r===HUMAN.r){a.x-=ux*(r-d);a.y-=uy*(r-d);}}
    }
    this.t+=dt;
  }
  boxDist(){return dist(this.box,this.dest);}
  success(){return this.boxDist()<=42;}
}
// Cenario3 (Etapa6): destinos = interior logo apos abertura real p/ rua central.
// Cenario2 (27,24)/(27,39) era slot de corredor, nao entrada da rua (parede ao norte da inferior) - invalidado p/ criterio de passagem, preservado.
const DOORS=[{tile:[11,25],x:11*T+T/2,y:25*T+T/2},{tile:[13,42],x:13*T+T/2,y:42*T+T/2}];
if(require.main===module){
const v2=JSON.parse(fs.readFileSync(path.join(__dirname,'etapa5_validacao_v2_2026-12-16T06-57-48-114Z.json'),'utf8')).params;
// Cenario v2 (corrige v1 destino trivial, preservado como evidencia invalida):
// caixa nasce na rua central (tiles livres linhas 29-37), destino = centro de
// tile-porta real (parede dos dois lados) voltado p/ rua: (27,24) casa superior
// ou (27,39) casa inferior. Distancia inicial >400px garantida por construcao.
const N=50,episodes=[];
for(let i=0;i<N;i++){
  const seed=2400000+i,rnd=mulberry32(seed);
  const dest=DOORS[i%2];
  let boxC;do{boxC={x:(8+rnd()*18)*T,y:(29+rnd()*8)*T};}while(dist(boxC,dest)<450);
  const boxObj={id:'rua-spawn',x:boxC.x-28,y:boxC.y-28,width:56,height:56};
  const obstacles=wallAABBs.map(w=>({...w})).concat(
    debris.map(d=>({x:d.x+d.width/2,y:d.y+d.height/2,w:d.width,h:d.height})));
  const ang=rnd()*Math.PI*2;
  const agentPos={x:clamp(boxC.x+Math.cos(ang)*170,30,W*T-30),y:clamp(boxC.y+Math.sin(ang)*170,30,H*T-30)};
  const env=new EnvB(boxObj,dest,agentPos,obstacles);
  const agent=new Agent(v2);let steps=0;const MAX=60*120;
  while(steps<MAX&&!env.success()){env.step(agent.act(env));steps++;}
  const ep={seed,boxStart:{x:Math.round(boxC.x),y:Math.round(boxC.y)},
    dest:{x:dest.x,y:dest.y,tile:dest.tile},
    initDistance:Math.round(env.initBoxDist),success:env.success(),
    time:+(steps/60).toFixed(1),finalDistance:Math.round(env.boxDist()),
    collisions:env.collisions,stuck:agent.stuckEvents,repositions:agent.repositions};
  episodes.push(ep);console.log(JSON.stringify(ep));
}
const succ=episodes.filter(e=>e.success).length;
const out={runAt:new Date().toISOString(),frente:'B-nivel4-mapa-real-baseline-v2-cenario2-rua-para-porta',
  map:{w:W,h:H,tile:T,wallTiles:wallAABBs.length,debris:debris.length,
    jsonSha256:crypto.createHash('sha256').update(raw).digest('hex')},
  agent:'v2 sem modificacoes, sem rota privilegiada (alvo direto)',
  timeLimitSec:120,n:N,successes:succ,successRate:succ/N,
  meanFinalDistance:Math.round(episodes.reduce((s,e)=>s+e.finalDistance,0)/N),
  meanInitDistance:Math.round(episodes.reduce((s,e)=>s+e.initDistance,0)/N),
  episodes};
const file=path.join(__dirname,`etapa5_frenteB_nivel4_${out.runAt.replace(/[:.]/g,'-')}.json`);
fs.writeFileSync(file,JSON.stringify(out,null,1));
console.log('RESUMO',succ+'/'+N,'meanFinal',out.meanFinalDistance,'meanInit',out.meanInitDistance);
console.log('FILE',file,fs.statSync(file).size,crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'));

}
module.exports={EnvB,DOORS:typeof DOORS!=='undefined'?DOORS:null,wallAABBs,debris,W,H,T};

});
__define("etapa5_planejador_astar.js", function(module,exports,require){
// Etapa 6 (Resp25): planejador deterministico A* de transporte da caixa.
// Grade 16px. Estado = celula do centro da caixa. Acao = empurrar p/ celula
// vizinha (4 direcoes); exige: (a) caixa 56x56 cabe na celula destino sem
// sobrepor obstaculo (inflacao 28px); (b) celula atras da caixa (posicao do
// jogador p/ empurrar) livre p/ corpo r=20 (inflacao 20px). Custo = distancia
// + penalidade de troca de direcao (reposicionar custa tempo). Caminho ->
// waypoints por segmento colinear; controlador v2 (params intactos) executa
// cada segmento com alvo=waypoint. Replaneja se: timeout de segmento 14s,
// desvio da caixa >96px do caminho, ou caixa sem progresso 6s no segmento.
// Limitacao documentada: nao planeja caminho do jogador ate a posicao de
// empurrao (v2 align/orbit cuida); obstaculos conhecidos do laboratorio.
'use strict';
const {Agent}=require('./etapa5_box_transport_agent.js');
const {dist,clamp}=require('./etapa5_box_transport_env.js');
// CELL 16px (Resp25) com centros em multiplos de 16: centro da porta (1760) e celula exata;
// sem offset, centros a 8px do centro da porta nao cabem caixa56 em porta64 (inflacao28)
const CELL=16, BOX_HALF=28, PLAYER_R=20, TURN_COST=48;

function buildGrid(obstacles,bounds){
  const gw=Math.ceil(bounds.w/CELL), gh=Math.ceil(bounds.h/CELL);
  const boxFree=new Uint8Array(gw*gh).fill(1), playerFree=new Uint8Array(gw*gh).fill(1);
  const mark=(free,infl)=>{
    for(let gy=0;gy<gh;gy++)for(let gx=0;gx<gw;gx++){
      const cx=gx*CELL+CELL, cy=gy*CELL+CELL;
      if(cx<infl||cy<infl||cx>bounds.w-infl||cy>bounds.h-infl)free[gy*gw+gx]=0;
    }
    for(const o of obstacles){
      const x0=Math.max(0,Math.floor((o.x-infl-o.w/2)/CELL)), x1=Math.min(gw-1,Math.floor((o.x+infl+o.w/2)/CELL));
      const y0=Math.max(0,Math.floor((o.y-infl-o.h/2)/CELL)), y1=Math.min(gh-1,Math.floor((o.y+infl+o.h/2)/CELL));
      for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){
        const cx=gx*CELL+CELL, cy=gy*CELL+CELL;
        if(Math.abs(cx-o.x)<infl+o.w/2&&Math.abs(cy-o.y)<infl+o.h/2)free[gy*gw+gx]=0;
      }
    }
  };
  mark(boxFree,BOX_HALF); mark(playerFree,PLAYER_R);
  return {gw,gh,boxFree,playerFree,bounds};
}
function nearestFree(grid,free,p){
  let best=null,bd=1e18;
  const gx0=clamp(Math.floor(p.x/CELL),0,grid.gw-1), gy0=clamp(Math.floor(p.y/CELL),0,grid.gh-1);
  for(let r=0;r<Math.max(grid.gw,grid.gh);r++){
    for(let gy=Math.max(0,gy0-r);gy<=Math.min(grid.gh-1,gy0+r);gy++)
    for(let gx=Math.max(0,gx0-r);gx<=Math.min(grid.gw-1,gx0+r);gx++){
      if(!free[gy*grid.gw+gx])continue;
      const c={x:gx*CELL+CELL,y:gy*CELL+CELL},d=dist(c,p);
      if(d<bd){bd=d;best={gx,gy,...c};}
    }
    if(best&&bd<=r*CELL)break;
  }
  return best;
}
// A* com estado (celula, direcao de chegada 0..3, 4=inicio)
function planPath(grid,start,goal){
  const {gw,gh,boxFree,playerFree}=grid;
  const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
  const s=nearestFree(grid,boxFree,start), g=nearestFree(grid,boxFree,goal);
  if(!s||!g)return null;
  const key=(x,y,d)=>(y*gw+x)*5+d;
  const open=[{x:s.gx,y:s.gy,d:4,g:0,f:0,parent:null}];
  const heapPush=n=>{open.push(n);let i=open.length-1;while(i>0){const par=(i-1)>>1;
    if(open[par].f<=open[i].f)break;[open[par],open[i]]=[open[i],open[par]];i=par;}};
  const heapPop=()=>{const top=open[0],last=open.pop();
    if(open.length){open[0]=last;let i=0;for(;;){let l=2*i+1,r=l+1,m=i;
      if(l<open.length&&open[l].f<open[m].f)m=l;
      if(r<open.length&&open[r].f<open[m].f)m=r;
      if(m===i)break;[open[m],open[i]]=[open[i],open[m]];i=m;}}
    return top;};
  const best=new Map([[key(s.gx,s.gy,4),0]]);
  const h=(x,y)=>(Math.abs(x-g.gx)+Math.abs(y-g.gy))*CELL;
  let found=null,expansions=0;
  while(open.length){
    const cur=heapPop();expansions++;
    if(cur.x===g.gx&&cur.y===g.gy){found=cur;break;}
    if(cur.g>(best.get(key(cur.x,cur.y,cur.d))??Infinity))continue;
    for(let d=0;d<4;d++){
      const [dx,dy]=DIRS[d], nx=cur.x+dx, ny=cur.y+dy;
      if(nx<0||ny<0||nx>=gw||ny>=gh||!boxFree[ny*gw+nx])continue;
      // jogador atras da caixa: celula central ou deslocada +-1 perpendicular
      // (posicionamento real nao exige centro exato da celula)
      let standOk=false;
      for(const off of [0,-1,1]){
        const px=cur.x-dx+(dy!==0?off:0), py=cur.y-dy+(dx!==0?off:0);
        if(px>=0&&py>=0&&px<gw&&py<gh&&playerFree[py*gw+px]){standOk=true;break;}
      }
      if(!standOk)continue;
      const ng=cur.g+CELL+(cur.d!==4&&cur.d!==d?TURN_COST:0);
      const k=key(nx,ny,d);
      if(ng<(best.get(k)??Infinity)){best.set(k,ng);
        heapPush({x:nx,y:ny,d,g:ng,f:ng+h(nx,ny),parent:cur});}
    }
  }
  if(!found)return null;
  const cells=[];for(let n=found;n;n=n.parent)cells.push({gx:n.gx??n.x,gy:n.gy??n.y,
    x:n.x*CELL+CELL,y:n.y*CELL+CELL,d:n.d});
  cells.reverse();
  // waypoints: fim de cada segmento colinear; ultimo = destino exato
  const waypoints=[];
  for(let i=1;i<cells.length;i++){
    if(i===cells.length-1||cells[i+1].d!==cells[i].d)
      waypoints.push({x:cells[i].x,y:cells[i].y});
  }
  if(waypoints.length)waypoints[waypoints.length-1]={x:goal.x,y:goal.y};
  else waypoints.push({x:goal.x,y:goal.y});
  return {cells,waypoints,cost:found.g,expansions,startCell:s,goalCell:g};
}
class PlannerAgent{
  constructor(params,obstacles,bounds,dest){
    this.inner=new Agent(params);
    const sig=bounds.w+'x'+bounds.h+':'+obstacles.length+':'+(obstacles[0]?obstacles[0].x+','+obstacles[0].y:'');
    if(PlannerAgent._cache&&PlannerAgent._cache.sig===sig&&obstacles.length>100)this.grid=PlannerAgent._cache.grid;
    else{this.grid=buildGrid(obstacles,bounds);
      if(obstacles.length>100)PlannerAgent._cache={sig,grid:this.grid};}
    this.dest=dest;this.waypoints=null;this.wpIndex=0;this.replans=0;
    this.segTime=0;this.lastProgressBox=null;this.noProgress=0;this.planFailures=0;
    this.pathCells=null;
  }
  get stuckEvents(){return this.inner.stuckEvents;}
  get repositions(){return this.inner.repositions;}
  plan(box){
    const p=planPath(this.grid,box,this.dest);
    if(!p){this.planFailures++;this.waypoints=[this.dest];this.pathCells=null;}
    else{this.waypoints=p.waypoints;this.pathCells=p.cells;this.lastPlan=p;}
    this.wpIndex=0;this.segTime=0;this.noProgress=0;this.lastProgressBox={...box};
  }
  act(env){
    if(!this.waypoints)this.plan(env.box);
    this.segTime+=env.dt;
    if(this.lastProgressBox&&dist(env.box,this.lastProgressBox)>24){
      this.lastProgressBox={...env.box};this.noProgress=0;
    }else this.noProgress+=env.dt;
    if((this.segTime>20||this.noProgress>6)&&dist(env.box,this.dest)>42){
      this.replans++;this.plan(env.box);
      if(this.replans>40)this.waypoints=[this.dest];
    }
    // pure-pursuit: alvo = ponto do caminho 160px a frente da projecao da caixa;
    // perto do fim, alvo = destino exato. Evita parar/desacelerar em cada segmento.
    let target=this.dest;
    if(this.pathCells&&this.pathCells.length>1&&dist(env.box,this.dest)>120){
      let bestI=0,bd=1e18;
      for(let i=0;i<this.pathCells.length;i++){
        const d=dist(env.box,this.pathCells[i]);if(d<bd){bd=d;bestI=i;}
      }
      let acc=0;target=this.pathCells[this.pathCells.length-1];
      for(let i=bestI;i<this.pathCells.length-1;i++){
        acc+=dist(this.pathCells[i],this.pathCells[i+1]);
        if(acc>=160){target=this.pathCells[i+1];break;}
      }
    }
    env.dest={x:target.x,y:target.y};
    env.s={gap:null};
    return this.inner.act(env);
  }
}
module.exports={CELL,buildGrid,nearestFree,planPath,PlannerAgent};

});
__define("etapa7_execucao_jogador.js", function(module,exports,require){
// Etapa 7 (Resp27): A* do jogador ate posicao de empurrao + recuperacao
// de caixa encostada, sobre o planejador Etapa6 congelado (subclasse, sem
// alterar etapa5_planejador_astar.js nem params v2/fisica).
// Maquina: NAVEGAR (A* jogador, grade16 playerFree + caixa como obstaculo)
// -> EMPURRAR (PlannerAgent.act pure-pursuit). Volta a NAVEGAR se alinhamento
// perdido; RECUPERAR se empurrao sem deslocamento da caixa por 3s: escolhe
// direcao alternativa de empurrao (+-45/+-90/180) com celula destino da caixa
// e posicao do jogador livres e maior avanco ao longo do caminho, navega ate
// la e empurra 3s, depois replaneja caminho da caixa.
'use strict';
const {PlannerAgent,CELL,nearestFree}=require('./etapa5_planejador_astar.js');
const {dist,clamp,HUMAN}=require('./etapa5_box_transport_env.js');

function planPlayer(grid,box,start,goal){
  const {gw,gh}=grid;
  const free=new Uint8Array(grid.playerFree);
  // caixa como obstaculo p/ jogador (inflacao r20+half28=48), exceto perto do goal
  const bx0=Math.max(0,Math.floor((box.x-48)/CELL)),bx1=Math.min(gw-1,Math.floor((box.x+48)/CELL));
  const by0=Math.max(0,Math.floor((box.y-48)/CELL)),by1=Math.min(gh-1,Math.floor((box.y+48)/CELL));
  for(let gy=by0;gy<=by1;gy++)for(let gx=bx0;gx<=bx1;gx++){
    const cx=gx*CELL+CELL,cy=gy*CELL+CELL;
    if(Math.abs(cx-box.x)<48&&Math.abs(cy-box.y)<48&&dist({x:cx,y:cy},goal)>24)
      free[gy*gw+gx]=0;
  }
  const s=nearestFree(grid,free,start),g=nearestFree(grid,free,goal);
  if(!s||!g)return null;
  const DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  const key=(x,y)=>y*gw+x;
  const open=[{x:s.gx,y:s.gy,g:0,f:0,parent:null}];
  const best=new Map([[key(s.gx,s.gy),0]]);
  const h=(x,y)=>Math.hypot(x-g.gx,y-g.gy)*CELL;
  const push=n=>{open.push(n);let i=open.length-1;while(i>0){const p=(i-1)>>1;
    if(open[p].f<=open[i].f)break;[open[p],open[i]]=[open[i],open[p]];i=p;}};
  const pop=()=>{const t=open[0],l=open.pop();if(open.length){open[0]=l;let i=0;
    for(;;){let a=2*i+1,b=a+1,m=i;if(a<open.length&&open[a].f<open[m].f)m=a;
      if(b<open.length&&open[b].f<open[m].f)m=b;if(m===i)break;
      [open[m],open[i]]=[open[i],open[m]];i=m;}}return t;};
  let found=null;
  while(open.length){
    const cur=pop();
    if(cur.x===g.gx&&cur.y===g.gy){found=cur;break;}
    if(cur.g>(best.get(key(cur.x,cur.y))??Infinity))continue;
    for(const [dx,dy] of DIRS){
      const nx=cur.x+dx,ny=cur.y+dy;
      if(nx<0||ny<0||nx>=gw||ny>=gh||!free[ny*gw+nx])continue;
      if(dx&&dy&&(!free[cur.y*gw+nx]||!free[ny*gw+cur.x]))continue; // sem cortar quina
      const ng=cur.g+CELL*Math.hypot(dx,dy),k=key(nx,ny);
      if(ng<(best.get(k)??Infinity)){best.set(k,ng);
        push({x:nx,y:ny,g:ng,f:ng+h(nx,ny),parent:cur});}
    }
  }
  if(!found)return null;
  const pts=[];for(let n=found;n;n=n.parent)pts.push({x:n.x*CELL+CELL,y:n.y*CELL+CELL});
  pts.reverse();pts.push({x:goal.x,y:goal.y});
  return pts;
}
class Etapa7Agent extends PlannerAgent{
  constructor(params,obstacles,bounds,dest){
    super(params,obstacles,bounds,dest);
    this.mode='push' // v2 conservador: so intervem quando empurrao trava;this.playerPath=null;this.navGoal=null;this.navTime=0;
    this.pushBoxRef=null;this.pushNoMove=0;this.recoveryDir=null;this.recoveryTime=0;
    this.navigations=0;this.recoveries=0;this.playerPlanFailures=0;
  }
  desiredDir(env){
    // direcao de empurrao = do caminho da caixa (lookahead) ou destino
    let target=this.dest;
    if(this.pathCells&&this.pathCells.length>1){
      let bi=0,bd=1e18;
      for(let i=0;i<this.pathCells.length;i++){const d=dist(env.box,this.pathCells[i]);
        if(d<bd){bd=d;bi=i;}}
      let acc=0;target=this.pathCells[this.pathCells.length-1];
      for(let i=bi;i<this.pathCells.length-1;i++){
        acc+=dist(this.pathCells[i],this.pathCells[i+1]);
        if(acc>=160){target=this.pathCells[i+1];break;}}
    }
    const dx=target.x-env.box.x,dy=target.y-env.box.y,l=Math.hypot(dx,dy)||1;
    return {x:dx/l,y:dy/l,target};
  }
  startNavigate(env,dir){
    this.mode='push' // v2 conservador: so intervem quando empurrao trava;this.navTime=0;this.navigations++;
    this.navGoal={x:env.box.x-dir.x*77,y:env.box.y-dir.y*77};
    this.playerPath=planPlayer(this.grid,env.box,env.agent,this.navGoal);
    if(!this.playerPath)this.playerPlanFailures++;
  }
  startRecovery(env,baseDir){this.pushNoMove=0;
    // v3: recuperacao = A* do jogador ate posicao correta atras da caixa
    // na direcao desejada do caminho + replanejar caixa; sem empurrao lateral
    // (v1/v2 direcao alternativa piorou dev nivel3: registrado)
    this.recoveries++;this.replans++;this.plan(env.box);
    this.startNavigate(env,this.desiredDir(env));
  }
  act(env,_depth=0){
    if(!this.waypoints)this.plan(env.box);
    const dir=this.recoveryDir&&this.mode.startsWith('recover')
      ?this.recoveryDir:this.desiredDir(env);
    if(this.mode==='navigate'||this.mode==='recover-navigate'){
      this.navTime+=env.dt;
      const goal={x:env.box.x-dir.x*77,y:env.box.y-dir.y*77};
      if(!this.playerPath||this.navTime>8){
        if(this.navTime>8&&this.mode==='navigate'){this.mode='push';this.pushNoMove=0;this.pushBoxRef={...env.box};}
        else this.startNavigate(env,dir);
      }
      if(this.mode==='push')return super.act(env);
      if(dist(env.agent,goal)<=30){
        this.mode=this.mode==='recover-navigate'?'recover-push':'push';
        this.pushNoMove=0;this.pushBoxRef={...env.box};
        if(this.mode==='push')return super.act(env);
      }else{
        // pure-pursuit no caminho do jogador (lookahead 64px)
        let target=goal;
        if(this.playerPath){
          let bi=0,bd=1e18;
          for(let i=0;i<this.playerPath.length;i++){
            const d=dist(env.agent,this.playerPath[i]);if(d<bd){bd=d;bi=i;}}
          let acc=0;target=this.playerPath[this.playerPath.length-1];
          for(let i=bi;i<this.playerPath.length-1;i++){
            acc+=dist(this.playerPath[i],this.playerPath[i+1]);
            if(acc>=64){target=this.playerPath[i+1];break;}}
        }
        const dx=target.x-env.agent.x,dy=target.y-env.agent.y,l=Math.hypot(dx,dy)||1;
        const sp=HUMAN.speed*Math.min(1,l/50+0.3);
        env.dest=this.dest;env.s={gap:null};
        return {vx:dx/l*sp,vy:dy/l*sp,face:Math.atan2(env.box.y-env.agent.y,env.box.x-env.agent.x)};
      }
    }
    if(this.mode==='recover-push'){
      this.recoveryTime-=env.dt;
      const d=this.recoveryDir;
      const gx=env.box.x-d.x*47,gy=env.box.y-d.y*47; // ponto atras avancando
      const dx=gx-env.agent.x,dy=gy-env.agent.y,l=Math.hypot(dx,dy)||1;
      env.dest=this.dest;env.s={gap:null};
      const cmd={vx:dx/l*HUMAN.speed*0.85,vy:dy/l*HUMAN.speed*0.85,
        face:Math.atan2(d.y,d.x)};
      if(this.recoveryTime<=0){
        this.recoveryDir=null;this.replans++;this.plan(env.box);
        this.startNavigate(env,this.desiredDir(env));
      }
      return cmd;
    }
    // push: delega Etapa6; monitora deslocamento e alinhamento
    // so conta travamento se jogador em contato empurrando (inner push);
    // alinhamento inicial sem mover caixa nao e travamento
    if(this.pushBoxRef&&dist(env.box,this.pushBoxRef)>20){
      this.pushBoxRef={...env.box};this.pushNoMove=0;
    }else if(this.inner.state==='push'&&dist(env.agent,env.box)<90)
      this.pushNoMove+=env.dt;
    else {this.pushNoMove=0;this.pushBoxRef={...env.box};}
    const toAgent={x:env.agent.x-env.box.x,y:env.agent.y-env.box.y};
    const alignErr=Math.abs(Math.atan2(toAgent.y,toAgent.x)-Math.atan2(-dir.y,-dir.x));
    const alignN=Math.min(alignErr,Math.PI*2-alignErr);
    if(this.pushNoMove>3&&dist(env.box,this.dest)>42){
      this.startRecovery(env,dir);
      return _depth<2?this.act(env,_depth+1):super.act(env);
    }
    return super.act(env);
  }
}
module.exports={Etapa7Agent,planPlayer};

});
__define("etapa10a_posicionamento.js", function(module,exports,require){
// Etapa 10A (Resp31): A* do jogador ate posicao de empurrao DESDE O INICIO,
// somente nivel4. Depois de alcancar (<=30px), execucao Etapa6 intacta.
// Sem alterar fisica/params v2/Etapa6; nivel3 nao usa esta classe.
'use strict';
const {PlannerAgent}=require('./etapa5_planejador_astar.js');
const {planPlayer}=require('./etapa7_execucao_jogador.js');
const {dist,HUMAN}=require('./etapa5_box_transport_env.js');
class Etapa10AAgent extends PlannerAgent{
  constructor(params,obstacles,bounds,dest){
    super(params,obstacles,bounds,dest);
    this.mode='position';this.playerPath=null;this.navGoal=null;this.navTime=0;
    this.timeToPosition=null;this.positionReached=false;this.playerPlanFailures=0;
  }
  desiredDir(env){
    let target=this.dest;
    if(this.pathCells&&this.pathCells.length>1){
      let bi=0,bd=1e18;
      for(let i=0;i<this.pathCells.length;i++){const d=dist(env.box,this.pathCells[i]);
        if(d<bd){bd=d;bi=i;}}
      let acc=0;target=this.pathCells[this.pathCells.length-1];
      for(let i=bi;i<this.pathCells.length-1;i++){
        acc+=dist(this.pathCells[i],this.pathCells[i+1]);
        if(acc>=160){target=this.pathCells[i+1];break;}}
    }
    const dx=target.x-env.box.x,dy=target.y-env.box.y,l=Math.hypot(dx,dy)||1;
    return {x:dx/l,y:dy/l};
  }
  act(env){
    if(!this.waypoints)this.plan(env.box);
    if(this.mode==='position'){
      this.navTime+=env.dt;
      const dir=this.desiredDir(env);
      const goal={x:env.box.x-dir.x*77,y:env.box.y-dir.y*77};
      if(!this.playerPath){
        this.navGoal=goal;
        this.playerPath=planPlayer(this.grid,env.box,env.agent,goal);
        if(!this.playerPath){this.playerPlanFailures++;this.mode='push';return super.act(env);}
      }
      if(dist(env.agent,goal)<=30||this.navTime>20){
        this.positionReached=dist(env.agent,goal)<=30;
        this.timeToPosition=+this.navTime.toFixed(2);
        this.mode='push';return super.act(env);
      }
      let target=goal,bd=1e18,bi=0;
      for(let i=0;i<this.playerPath.length;i++){
        const d=dist(env.agent,this.playerPath[i]);if(d<bd){bd=d;bi=i;}}
      let acc=0;target=this.playerPath[this.playerPath.length-1];
      for(let i=bi;i<this.playerPath.length-1;i++){
        acc+=dist(this.playerPath[i],this.playerPath[i+1]);
        if(acc>=64){target=this.playerPath[i+1];break;}}
      const dx=target.x-env.agent.x,dy=target.y-env.agent.y,l=Math.hypot(dx,dy)||1;
      const sp=HUMAN.speed*Math.min(1,l/50+0.3);
      env.dest=this.dest;env.s={gap:null};
      return {vx:dx/l*sp,vy:dy/l*sp,
        face:Math.atan2(env.box.y-env.agent.y,env.box.x-env.agent.x)};
    }
    return super.act(env);
  }
}
module.exports={Etapa10AAgent};

});
__define("etapa11_posicionamento.js", function(module,exports,require){
// Etapa11: Etapa10A + deteccao de estagnacao no posicionamento.
// Causa das falhas 10A: agente nasce dentro de parede/debris ou trava
// contra obstaculo; esperava 20s. Aqui: sem progresso 1.5s -> tenta
// escapar p/ celula livre mais proxima; persistindo -> fallback Etapa6 cedo.
'use strict';
const {Etapa10AAgent}=require('./etapa10a_posicionamento.js');
const {dist,HUMAN}=require('./etapa5_box_transport_env.js');
class Etapa11Agent extends Etapa10AAgent{
  constructor(p,o,b,d,opts={}){super(p,o,b,d);
    this.stagWindow=opts.stagWindow??1.5;this.navCap=opts.navCap??8;
    this.escape=opts.escape??true;
    this.refPos=null;this.refTime=0;this.escapes=0;this.escaping=0;this.stagnations=0;}
  act(env){
    if(this.mode==='position'){
      if(!this.refPos){this.refPos={...env.agent};this.refTime=0;}
      this.refTime+=env.dt;
      if(this.refTime>=this.stagWindow){
        const moved=dist(env.agent,this.refPos);
        this.refPos={...env.agent};this.refTime=0;
        if(moved<12){
          this.stagnations++;
          if(this.escape&&this.escapes<2&&this.playerPath&&this.playerPath.length){
            this.escapes++;this.escaping=2;
          }else{
            this.positionReached=false;this.timeToPosition=+this.navTime.toFixed(2);
            this.mode='push';return super.act(env);
          }
        }
      }
      if(this.navTime>this.navCap){
        this.positionReached=false;this.timeToPosition=+this.navTime.toFixed(2);
        this.mode='push';return super.act(env);
      }
      if(this.escaping>0){
        this.escaping-=env.dt;this.navTime+=env.dt;
        const t=this.playerPath[0];
        const dx=t.x-env.agent.x,dy=t.y-env.agent.y,l=Math.hypot(dx,dy)||1;
        env.dest=this.dest;env.s={gap:null};
        return {vx:dx/l*HUMAN.speed,vy:dy/l*HUMAN.speed,
          face:Math.atan2(dy,dx)};
      }
    }
    return super.act(env);
  }
}
module.exports={Etapa11Agent};

});
__define("etapa12_empurrao.js", function(module,exports,require){
// Etapa12 (lab isolado, nivel4): supervisor de EMPURRAO sobre Etapa11 intacta.
// Diagnostico (etapa12_analise_falhas): 36/38 falhas Etapa11 nunca entram em
// inner:push; ficam em inner:align ~112s (ponto de empurrao dentro de
// obstaculo, agente preso em debris ou caixa encostada). Align nao tem
// timeout/navegacao; replanejar a caixa nao muda o ponto inalcancavel.
// Fisica/params v2/planejador/posicionamento Etapa11: intactos.
// Supervisor so intervem em stall comprovado na fase push:
//  - align continuo > alignTimeout, ou caixa <16px em stallWindow, ou
//    agente longe da caixa por >3s;
//  -> escolhe candidato (direcao x distancia x lateral) com stand livre,
//     caixa-frente livre e caminho A* do jogador (planPlayer Etapa7);
//     navega ate o stand; se direcao diverge da desejada (extracao de
//     caixa encostada), empurra nessa direcao ate deslocar 56px e replaneja;
//     senao forca inner:push. Candidato que trava entra em blacklist.
// Sucesso normal nao dispara o supervisor (sem stall).
'use strict';
const {Etapa11Agent}=require('./etapa11_posicionamento.js');
const {planPlayer}=require('./etapa7_execucao_jogador.js');
const {dist,HUMAN}=require('./etapa5_box_transport_env.js');

class Etapa12Agent extends Etapa11Agent{
  constructor(p,o,b,d,opts={}){
    super(p,o,b,d,opts);
    this.obstacles12=o;
    this.alignTimeout=opts.alignTimeout??4.5;
    this.stallWindow=opts.stallWindow??6;
    this.maxInterventions=opts.maxInterventions??16;
    this.destStallWindow=opts.destStallWindow??10;
    this.forceExtractAfter=opts.forceExtractAfter??2;
    this.sup=null; // {kind:'nav'|'push',dir,stand,path,time,boxStart,dot,key}
    this.alignTime=0;this.farTime=0;this.cooldown=0;
    this.boxRef=null;this.boxRefTime=0;
    this.interventions=0;this.supNavs=0;this.supPushes=0;this.supFails=0;
    this.tried=new Map();this.trapRef=null;this.trapTime=0;
    this.bestDest=1e18;this.destStallTime=0;this.lastBoxAtInterv=null;this.noMoveInterv=0;this.forceExtract=false;
  }
  inObs(p,infl){
    for(const w of this.obstacles12)
      if(Math.abs(p.x-w.x)<infl+w.w/2&&Math.abs(p.y-w.y)<infl+w.h/2)return true;
    return false;
  }
  candidates(env){
    const des=this.desiredDir(env);
    const angs=[0,Math.PI/4,-Math.PI/4,Math.PI/2,-Math.PI/2,Math.PI];
    const dirs=angs.map(a=>{const c=Math.cos(a),s=Math.sin(a);
      return {x:des.x*c-des.y*s,y:des.x*s+des.y*c};});
    for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]])dirs.push({x,y});
    const seen=new Set(),uniq=[];
    for(const d of dirs){const k=Math.round(Math.atan2(d.y,d.x)*8);
      if(!seen.has(k)){seen.add(k);uniq.push(d);}}
    const boxInObs=this.inObs(env.box,26);
    const out=[];
    for(const dir of uniq){
      const dot=dir.x*des.x+dir.y*des.y;
      const ahead={x:env.box.x+dir.x*64,y:env.box.y+dir.y*64};
      // frente da caixa bloqueada -> direcao inutil, salvo extracao de
      // caixa ja sobreposta (frente menos sobreposta que a posicao atual)
      if(this.inObs(ahead,26)&&!boxInObs)continue;
      if(this.inObs(ahead,26)&&dot>0.7)continue;
      for(const sd of [70,60,82])for(const lat of [0,20,-20,40,-40]){
        const stand={x:env.box.x-dir.x*sd-dir.y*lat,
                     y:env.box.y-dir.y*sd+dir.x*lat};
        if(this.inObs(stand,20))continue;
        const key=Math.round(Math.atan2(dir.y,dir.x)*4)+':'+Math.sign(lat)+':'+sd;
        const score=dot*100-Math.abs(lat)*0.35-Math.abs(sd-70)*0.2
          -(this.tried.get(key)||0)*60;
        out.push({dir,dot,stand,lat,sd,key,score});
      }
    }
    out.sort((a,b)=>b.score-a.score);
    if(this.forceExtract){const ex=out.filter(c=>c.dot<0.7);if(ex.length)return ex;}
    return out;
  }
  startIntervention(env){
    if(this.interventions>=this.maxInterventions)return false;
    if(this.forceExtractAfter>0){
      if(this.lastBoxAtInterv&&dist(env.box,this.lastBoxAtInterv)<16)this.noMoveInterv++;
      else this.noMoveInterv=0;
      this.forceExtract=this.noMoveInterv>=this.forceExtractAfter;
      if(this.forceExtract)this.noMoveInterv=0;
      this.lastBoxAtInterv={...env.box};
    }
    const cands=this.candidates(env);
    let triedPaths=0;
    for(const c of cands){
      if(triedPaths>=10)break;
      const path=planPlayer(this.grid,env.box,env.agent,c.stand);
      triedPaths++;
      if(!path)continue;
      let pathLen=0;for(let i=1;i<path.length;i++)pathLen+=dist(path[i],path[i-1]);
      c.path=path;c.score-=pathLen*0.02;
      // aceita o primeiro viavel se alinhado; senao compara ate 3 viaveis
      if(c.dot>0.7||triedPaths>=3||c===cands[cands.length-1]){
        this.sup={kind:'nav',...c,time:0};
        this.interventions++;this.supNavs++;
        this.trapRef={...env.agent};this.trapTime=0;
        return true;
      }
      // guarda melhor divergente e segue procurando alinhado
      if(!this._bestDiv||c.score>this._bestDiv.score)this._bestDiv=c;
    }
    if(this._bestDiv){const c=this._bestDiv;this._bestDiv=null;
      this.sup={kind:'nav',...c,time:0};this.interventions++;this.supNavs++;
      this.trapRef={...env.agent};this.trapTime=0;return true;}
    return false;
  }
  endIntervention(env,failed){
    if(failed&&this.sup){
      this.tried.set(this.sup.key,(this.tried.get(this.sup.key)||0)+1);
      this.supFails++;
    }
    this.sup=null;this.alignTime=0;this.farTime=0;
    this.boxRef={...env.box};this.boxRefTime=0;this.cooldown=failed?0.5:2;
  }
  act(env){
    if(this.mode==='position')return super.act(env);
    const dt=env.dt;
    if(this.cooldown>0)this.cooldown-=dt;
    if(this.sup){
      const s=this.sup;s.time+=dt;
      if(s.kind==='nav'){
        // armadilha fisica: comandando e nao sai do lugar
        this.trapTime+=dt;
        if(this.trapTime>=1.5){
          const moved=dist(env.agent,this.trapRef);
          this.trapRef={...env.agent};this.trapTime=0;
          if(moved<10){this.endIntervention(env,true);
            if(this.startIntervention(env))return this.act(env);
            return super.act(env);}
        }
        if(dist(env.agent,s.stand)<=26||s.time>10){
          if(s.time>10&&dist(env.agent,s.stand)>60){
            this.endIntervention(env,true);
            if(this.startIntervention(env))return this.act(env);
            return super.act(env);
          }
          if(s.dot<0.7){s.kind='push';s.time=0;s.boxStart={...env.box};this.supPushes++;}
          else{this.inner.state='push';this.inner.stuckTimer=0;
            this.endIntervention(env,false);return super.act(env);}
        }else{
          let bi=0,bd=1e18;
          for(let i=0;i<s.path.length;i++){const dd=dist(env.agent,s.path[i]);
            if(dd<bd){bd=dd;bi=i;}}
          let acc=0,target=s.path[s.path.length-1];
          for(let i=bi;i<s.path.length-1;i++){
            acc+=dist(s.path[i],s.path[i+1]);
            if(acc>=64){target=s.path[i+1];break;}}
          const dx=target.x-env.agent.x,dy=target.y-env.agent.y;
          const l=Math.hypot(dx,dy)||1;
          const sp=HUMAN.speed*Math.min(1,l/50+0.3);
          env.dest=this.dest;env.s={gap:null};
          return {vx:dx/l*sp,vy:dy/l*sp,
            face:Math.atan2(env.box.y-env.agent.y,env.box.x-env.agent.x)};
        }
      }
      if(this.sup&&this.sup.kind==='push'){
        const s2=this.sup;
        if(dist(env.box,s2.boxStart)>=56||s2.time>3.5){
          this.replans++;this.plan(env.box);
          this.inner.state='align';
          this.endIntervention(env,false);
          return super.act(env);
        }
        const gx=env.box.x-s2.dir.x*47,gy=env.box.y-s2.dir.y*47;
        const dx=gx-env.agent.x,dy=gy-env.agent.y,l=Math.hypot(dx,dy)||1;
        env.dest=this.dest;env.s={gap:null};
        return {vx:dx/l*HUMAN.speed*0.9,vy:dy/l*HUMAN.speed*0.9,
          face:Math.atan2(s2.dir.y,s2.dir.x)};
      }
    }
    // deteccao de stall na fase push
    if(this.inner.state==='align')this.alignTime+=dt;else this.alignTime=0;
    if(dist(env.agent,env.box)>220)this.farTime+=dt;else this.farTime=0;
    if(!this.boxRef){this.boxRef={...env.box};this.boxRefTime=0;}
    this.boxRefTime+=dt;
    let boxStalled=false;
    if(this.boxRefTime>=this.stallWindow){
      boxStalled=dist(env.box,this.boxRef)<16&&dist(env.box,this.dest)>42;
      this.boxRef={...env.box};this.boxRefTime=0;
    }
    const dd=dist(env.box,this.dest);
    if(dd<this.bestDest-8){this.bestDest=dd;this.destStallTime=0;}
    else this.destStallTime+=dt;
    const destStalled=this.destStallWindow>0&&this.destStallTime>this.destStallWindow&&dd>42;
    if(this.cooldown<=0&&(this.alignTime>this.alignTimeout||this.farTime>3||boxStalled||destStalled)){
      if(destStalled)this.destStallTime=0;
      if(this.startIntervention(env))return this.act(env);
      this.cooldown=3; // sem candidato viavel: nao martelar planPlayer
      this.alignTime=0;this.farTime=0;
    }
    return super.act(env);
  }
}
module.exports={Etapa12Agent};

});
__define("etapa12_env_fast.js", function(module,exports,require){
// Etapa12 harness: EnvB com indice espacial p/ near(). Fisica identica:
// mesmo conjunto, mesma ordem (indice original) de obstaculos retornados;
// verificado bit-identico contra EnvB em etapa12_dev.js --equiv.
'use strict';
const {EnvB}=require('./etapa5_frenteB_nivel4.js');
const CELLB=128;
class FastEnvB extends EnvB{
  constructor(boxObj,dest,agentPos,obstacles){
    super(boxObj,dest,agentPos,obstacles);
    this.buckets=new Map();this.stamp=new Int32Array(obstacles.length);
    this.queryId=0;
    obstacles.forEach((w,i)=>{
      const x0=Math.floor((w.x-w.w/2)/CELLB),x1=Math.floor((w.x+w.w/2)/CELLB);
      const y0=Math.floor((w.y-w.h/2)/CELLB),y1=Math.floor((w.y+w.h/2)/CELLB);
      for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){
        const k=gx+','+gy;
        if(!this.buckets.has(k))this.buckets.set(k,[]);
        this.buckets.get(k).push(i);
      }
    });
  }
  near(p,r){
    this.queryId++;
    const x0=Math.floor((p.x-r)/CELLB),x1=Math.floor((p.x+r)/CELLB);
    const y0=Math.floor((p.y-r)/CELLB),y1=Math.floor((p.y+r)/CELLB);
    const idx=[];
    for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){
      const b=this.buckets.get(gx+','+gy);if(!b)continue;
      for(const i of b){
        if(this.stamp[i]===this.queryId)continue;
        this.stamp[i]=this.queryId;
        const w=this.walls[i];
        if(Math.abs(w.x-p.x)<r+w.w/2&&Math.abs(w.y-p.y)<r+w.h/2)idx.push(i);
      }
    }
    idx.sort((a,b)=>a-b);
    return idx.map(i=>this.walls[i]);
  }
}
module.exports={FastEnvB};

});
__define("neural_sensors.js", function(module,exports,require){
// Sensores da rede (27 entradas), todos normalizados ~[-1,1]:
//  0-7   raios em 8 direcoes RELATIVAS ao face (0=frente), sem coordenadas absolutas (dist. ate parede/obstaculo/caixa, /400, teto 1)
//  8-10  vetor agente->caixa (/600) + distancia (/700)
// 11-13  vetor caixa->destino (/600) + distancia (/700)
// 14-15  vetor agente->destino (/600)
// 16-18  vetor agente->passagem (gap nivel 3, /600) + flag temGap (mesma info que o
//        controlador parametrizado usa; sem gap = 0,0,0)
// 19-20  velocidade agente (/140)   21-22 velocidade caixa (/140)
// 23-24  sin/cos do angulo agente->caixa relativo ao face
// 25-26  sin/cos do angulo de empurrao desejado (caixa->destino) relativo ao face
'use strict';
const {ARENA,BOX,clamp}=require('../etapa5/etapa5_box_transport_env.js');
const RAY_MAX=400;
// distancia do raio (ox,oy,dx,dy) ate AABB centrada; Infinity se nao acerta
function rayAABB(ox,oy,dx,dy,cx,cy,hw,hh){
  let tmin=0,tmax=Infinity;
  if(Math.abs(dx)<1e-9){if(ox<cx-hw||ox>cx+hw)return Infinity;}
  else{let t1=(cx-hw-ox)/dx,t2=(cx+hw-ox)/dx;if(t1>t2)[t1,t2]=[t2,t1];tmin=Math.max(tmin,t1);tmax=Math.min(tmax,t2);if(tmin>tmax)return Infinity;}
  if(Math.abs(dy)<1e-9){if(oy<cy-hh||oy>cy+hh)return Infinity;}
  else{let t1=(cy-hh-oy)/dy,t2=(cy+hh-oy)/dy;if(t1>t2)[t1,t2]=[t2,t1];tmin=Math.max(tmin,t1);tmax=Math.min(tmax,t2);if(tmin>tmax)return Infinity;}
  return tmin;
}
function sense(env,out){
  const a=env.agent,b=env.box,d=env.dest;
  for(let i=0;i<8;i++){
    const ang=a.face+i*Math.PI/4,dx=Math.cos(ang),dy=Math.sin(ang);
    // bordas da arena
    let t=Infinity;
    if(dx>1e-9)t=Math.min(t,(ARENA.w-a.x)/dx);else if(dx<-1e-9)t=Math.min(t,-a.x/dx);
    if(dy>1e-9)t=Math.min(t,(ARENA.h-a.y)/dy);else if(dy<-1e-9)t=Math.min(t,-a.y/dy);
    for(const w of env.walls)t=Math.min(t,rayAABB(a.x,a.y,dx,dy,w.x,w.y,w.w/2,w.h/2));
    t=Math.min(t,rayAABB(a.x,a.y,dx,dy,b.x,b.y,BOX.half,BOX.half));
    out[i]=clamp(t/RAY_MAX,0,1);
  }
  const bcx=b.x-a.x,bcy=b.y-a.y,bd=Math.hypot(bcx,bcy)||1;
  out[8]=clamp(bcx/600,-1,1);out[9]=clamp(bcy/600,-1,1);out[10]=clamp(bd/700,0,1);
  const dcx=d.x-b.x,dcy=d.y-b.y,dd=Math.hypot(dcx,dcy)||1;
  out[11]=clamp(dcx/600,-1,1);out[12]=clamp(dcy/600,-1,1);out[13]=clamp(dd/700,0,1);
  out[14]=clamp((d.x-a.x)/600,-1,1);out[15]=clamp((d.y-a.y)/600,-1,1);
  if(env.s.gap){out[16]=clamp((env.s.gap.x-a.x)/600,-1,1);out[17]=clamp((env.s.gap.y-a.y)/600,-1,1);out[18]=1;}
  else{out[16]=0;out[17]=0;out[18]=0;}
  out[19]=clamp(a.vx/140,-1,1);out[20]=clamp(a.vy/140,-1,1);
  out[21]=clamp(b.vx/140,-1,1);out[22]=clamp(b.vy/140,-1,1);
  const relBox=Math.atan2(bcy,bcx)-a.face;
  out[23]=Math.sin(relBox);out[24]=Math.cos(relBox);
  const relPush=Math.atan2(dcy,dcx)-a.face;
  out[25]=Math.sin(relPush);out[26]=Math.cos(relPush);
  return out;
}
module.exports={sense,rayAABB,RAY_MAX};

});
const {mulberry32,clamp,dist,HUMAN,BOX} = __require('etapa5_box_transport_env.js');
const {DOORS,wallAABBs,debris,W,H,T} = __require('etapa5_frenteB_nivel4.js');
const {FastEnvB} = __require('etapa12_env_fast.js');
const {Etapa12Agent} = __require('etapa12_empurrao.js');
const {rayAABB} = __require('neural_sensors.js');
const ARCH=[27,64,64,4];
const LAYERS=[];{let o=0;for(let i=0;i<3;i++){LAYERS.push({w:o,b:o+ARCH[i]*ARCH[i+1],inn:ARCH[i],out:ARCH[i+1]});o+=ARCH[i]*ARCH[i+1]+ARCH[i+1];}}
function forward(genome,input,out){
  let cur=input;
  for(let li=0;li<3;li++){const L=LAYERS[li],next=li===2?out:new Float32Array(L.out);
    for(let j=0;j<L.out;j++){let sum=genome[L.b+j];const base=L.w+j*L.inn;
      for(let i=0;i<L.inn;i++)sum+=genome[base+i]*cur[i];
      next[j]=Math.tanh(sum);}
    cur=next;}
  return out;
}

const V2_PARAMS = {"alignTol": 0.6897874355316367, "approachDist": 77.18031717828434, "pushSpeed": 0.8595423391022019, "moveSpeed": 0.9912014990672469, "correctionGain": 2.718985770695397, "repositionDist": 23.748844977414123, "stuckTime": 2.867668173193789, "orbitGain": 1.1103323928972693, "backoffTime": 0.47246229817715313, "sideBias": 0.7801299252189167, "waypointMargin": 77.15172047025335, "slowNear": 88.87912066854368};
const GENOME = new Float32Array([-0.21002480387687683, 0.035231344401836395, -0.14436784386634827, 0.21562711894512177, -0.1876537799835205, -0.10640540719032288, -0.03079095296561718, -0.12419649213552475, -0.0983305498957634, 0.49214136600494385, 0.05165727809071541, 0.3375130891799927, -0.20548079907894135, -0.055505018681287766, 0.2127234786748886, 0.25572067499160767, 0.2363000512123108, -0.05726048722863197, 0.0600106418132782, -0.07878535985946655, 0.008480608463287354, -0.19599151611328125, 0.08123779296875, 0.8809314966201782, -0.062549889087677, -0.6059567928314209, 0.17903919517993927, -0.4093545377254486, 0.1405789703130722, -0.24325910210609436, 0.024859823286533356, 0.007070599589496851, 0.07667429745197296, -0.0386735200881958, -0.15268056094646454, -0.35977703332901, -0.463909775018692, 0.1305215060710907, 0.08421200513839722, 0.3187268376350403, -0.009683518670499325, 0.3139168918132782, -0.23293523490428925, -0.177182137966156, -0.09239834547042847, 0.12599119544029236, -0.014249958097934723, 0.050012748688459396, 0.21785037219524384, -0.18671837449073792, 1.0775748491287231, 0.13372349739074707, -0.6399774551391602, -0.17214056849479675, 0.25369325280189514, 0.08742401748895645, 0.0710906833410263, -0.03378155454993248, 0.1666760891675949, -0.34265047311782837, -0.01965879276394844, 0.23657505214214325, 0.08129730075597763, -0.3513607382774353, 0.21942900121212006, -0.0998946949839592, -0.11285869777202606, 0.06486717611551285, 0.08587877452373505, -0.10163716971874237, -0.10552794486284256, -0.06597435474395752, -0.09132584184408188, 0.2528412640094757, 0.0025801490992307663, 0.06708366423845291, -0.1297745406627655, 1.4276525974273682, 0.024157796055078506, -0.5295704007148743, 0.1479351818561554, -0.22868035733699799, 0.08010746538639069, 0.043389465659856796, 0.022386113181710243, 0.06100307032465935, -0.06645435094833374, -0.09103479981422424, 0.21796931326389313, 0.3242790997028351, -0.518386721611023, 0.20892824232578278, -0.24998043477535248, 0.020755628123879433, -0.00781866256147623, 0.12741810083389282, -0.20104116201400757, 0.06212920323014259, 0.2800918519496918, -0.3203226923942566, -0.15396229922771454, -0.1883658617734909, 0.058897148817777634, 0.07896316051483154, -0.019535398110747337, 0.10923071950674057, 0.3532620966434479, -0.17618109285831451, -0.003659691195935011, 0.21145817637443542, 0.014149867929518223, 0.23746858537197113, 0.0458526574075222, -0.16434486210346222, -0.24924242496490479, -0.16688863933086395, -0.3831787407398224, -0.7947911024093628, -0.230596125125885, 0.07112505286931992, -0.0018148524686694145, -0.08558229357004166, 0.13892333209514618, -0.22506128251552582, 0.156914621591568, 0.3487953841686249, 0.10006648302078247, -0.274015337228775, -0.20246738195419312, -0.11406703293323517, -0.2942139506340027, -0.2435418963432312, 0.21430814266204834, -0.23476505279541016, 0.11897674202919006, -0.29604730010032654, -0.05911261588335037, 0.13197168707847595, -0.06533879786729813, -0.08719117939472198, -0.17836520075798035, 0.21654753386974335, -0.03672641143202782, -0.5235397815704346, -0.009244844317436218, -0.18653158843517303, 0.044805172830820084, 0.031200241297483444, -0.1850520223379135, -0.02205507457256317, -0.12536709010601044, 0.07122240215539932, 0.12287253141403198, 0.09524684399366379, -0.019925691187381744, -0.178080752491951, 0.15318219363689423, -0.014872740022838116, -1.0247892141342163, -0.0037065809592604637, 1.247770071029663, -0.029687291011214256, -0.5035302639007568, -0.07044176012277603, 0.04291046783328056, 0.07789447903633118, -0.11221625655889511, 0.058334965258836746, 0.032936908304691315, -0.14567410945892334, 0.13919249176979065, -0.5432532429695129, -0.13820478320121765, 0.31698480248451233, 0.3939213752746582, 0.16469185054302216, 0.19873255491256714, -0.06608486920595169, 0.1918625682592392, -0.14602071046829224, 0.08701063692569733, -0.04894929379224777, 0.07045234739780426, 0.16353683173656464, -0.29077839851379395, -1.058693528175354, 0.08723391592502594, 0.2775629162788391, -0.01968620903789997, -0.2788390517234802, -0.0026220146100968122, -0.007630134467035532, -0.12366040050983429, 0.1679491102695465, 0.09328455477952957, -0.12393531203269958, -0.14085905253887177, 0.1293431669473648, 0.019233061000704765, -0.0784396231174469, -0.11981674283742905, 0.08106459677219391, 0.13188710808753967, 0.10098972171545029, -0.20055578649044037, 0.09151996672153473, -0.3242172300815582, 0.022118566557765007, -0.16296447813510895, -0.17197123169898987, -0.13513818383216858, -0.17273493111133575, 0.30681750178337097, 0.07411497086286545, -0.5528656840324402, 0.06349334120750427, -0.40275171399116516, 0.01846066303551197, 0.1067509651184082, 0.16455866396427155, 0.18755574524402618, -0.1687682569026947, -0.08629188686609268, 0.013816393911838531, 0.08573918044567108, -0.727165937423706, -0.2715730369091034, -0.036556027829647064, 0.24785709381103516, -0.22130295634269714, -0.015212907455861568, -0.13639359176158905, 0.17440763115882874, -0.07665885984897614, 0.19740667939186096, -0.0013158301590010524, 0.011123614385724068, -0.24767787754535675, -0.20368291437625885, 0.8677108287811279, -0.033916670829057693, -0.2941899001598358, -0.1419956535100937, -0.9866203665733337, -0.2639840245246887, 0.11320901662111282, 0.029785439372062683, -0.16956618428230286, -0.24157415330410004, 0.19724899530410767, -0.1035839319229126, 0.16847826540470123, -0.5966874361038208, 0.20679673552513123, -0.010286089964210987, -0.06899616867303848, -0.46146008372306824, -0.025863006711006165, -0.10414664447307587, -0.22928857803344727, -0.12314019352197647, -0.25304368138313293, -0.2712635397911072, 0.2559327185153961, -0.4289197027683258, -0.008224200457334518, -0.08667846024036407, 0.015041998587548733, -0.4983524680137634, 0.07516172528266907, -0.12788769602775574, -0.20206700265407562, -0.09886394441127777, 0.057946134358644485, 0.0011932607740163803, 0.010908260010182858, 0.35283163189888, -0.24785175919532776, -0.21230168640613556, -0.21668462455272675, 0.030310850590467453, -0.294440895318985, -0.0101127028465271, -0.20917263627052307, -0.0009665553807280958, -0.20080111920833588, -0.16945253312587738, 0.20827151834964752, 0.07264560461044312, 0.18460091948509216, -0.2044350653886795, -0.24467220902442932, -0.3154750466346741, 1.0521771907806396, 0.05060303211212158, -0.30284756422042847, 0.07875710725784302, -0.21882617473602295, -0.16870127618312836, 0.07830997556447983, -0.06662026047706604, -0.25751346349716187, 0.00644255243241787, -0.3541446328163147, 0.023932429030537605, 0.17546503245830536, 0.03152685984969139, -0.08009915798902512, -0.259438693523407, -0.2520989775657654, -0.1117599755525589, 0.264848530292511, -0.014087014831602573, 0.07789918780326843, -0.3062474727630615, 0.2678976356983185, 0.11325396597385406, -0.07917877286672592, -0.113164022564888, 0.0047558085061609745, -0.1483377367258072, -0.11619311571121216, 0.02824302949011326, -0.19728335738182068, -0.010519063100218773, -0.044592030346393585, 0.01694135181605816, 0.09893908351659775, 0.017402013763785362, -0.12613479793071747, -0.17804096639156342, 0.14179594814777374, -0.3639312982559204, 0.5306762456893921, 0.32140761613845825, -0.3524264097213745, -0.47954079508781433, -0.19451114535331726, -0.14618979394435883, 0.3312142789363861, -0.23686860501766205, -0.0652187168598175, 0.02915296144783497, -0.3584156930446625, 0.5245697498321533, -0.17428314685821533, -0.19326229393482208, 0.29909253120422363, 0.05070801451802254, -0.0530817024409771, 0.1363113522529602, -0.17365482449531555, -0.23117093741893768, -0.050573237240314484, 0.09570584446191788, 0.04241005703806877, -0.11334484815597534, -0.2057926505804062, -0.33476218581199646, 0.11999189853668213, 0.2161116749048233, -0.16559253633022308, 0.1433969885110855, -0.2953580915927887, 0.012730383314192295, -0.21794137358665466, -0.0674356147646904, -0.08876090496778488, -0.009218734689056873, -0.28337788581848145, -0.05414128303527832, 0.20135796070098877, -0.1314619481563568, 0.02012775093317032, -0.2527819275856018, -0.1264670193195343, -0.13418380916118622, -0.07346076518297195, 0.09215176850557327, 0.21272310614585876, 0.3322662115097046, -0.0797494500875473, 0.1221429631114006, 0.008696476928889751, 0.056434448808431625, 0.4728350043296814, 0.08806103467941284, -0.42749306559562683, 0.032077234238386154, -0.12321595847606659, -0.0817577913403511, 0.19323019683361053, -0.147764652967453, -0.0992523729801178, 0.029153337702155113, -0.13454841077327728, -0.08634296804666519, -0.049726568162441254, 0.03681046888232231, -0.017963645979762077, 0.044741012156009674, 0.4414387047290802, 0.35101810097694397, 0.11879242211580276, 0.06120918318629265, -0.04453102871775627, 0.1578320562839508, 0.0660322904586792, 0.2526572048664093, 0.09490417689085007, -0.0018101137829944491, -0.03346944600343704, -0.12495392560958862, 0.03629583865404129, -0.09602218866348267, -0.023265663534402847, -0.06130809709429741, -0.023604413494467735, -0.3978605568408966, 0.17314831912517548, -0.1412496268749237, 0.0747208222746849, -0.4800533056259155, 0.0027703791856765747, 0.23253870010375977, 0.24386802315711975, -0.2836180329322815, -0.10623561590909958, 0.21562853455543518, -0.011803741566836834, -0.4450947344303131, -0.18878191709518433, 0.1971544623374939, -0.15663820505142212, -0.07940850406885147, 0.13958552479743958, -0.12147720158100128, -0.12230397015810013, 0.16270621120929718, 0.19118118286132812, 0.2719618082046509, -0.48078352212905884, -0.2925172448158264, 0.02735031023621559, 0.018430689349770546, 0.05098985880613327, 0.10396487265825272, -0.34992489218711853, 0.0956297293305397, -0.16662445664405823, 0.009157289750874043, 0.22270046174526215, -0.1377386897802353, -0.14297214150428772, 0.21834276616573334, -0.21117104589939117, -0.15350104868412018, -0.08520764857530594, 0.24409398436546326, 0.38993048667907715, -0.011902501806616783, -0.09757766127586365, -0.19940891861915588, 0.0521247424185276, 0.07566250115633011, 0.29843100905418396, -0.04599447548389435, 0.29161447286605835, -0.050957418978214264, 0.09005798399448395, 0.10596127808094025, 0.007811740040779114, -0.11199454218149185, 0.1767854243516922, 0.29076269268989563, -0.13144001364707947, 0.13583379983901978, 0.3761039078235626, 0.2114097774028778, -0.18777813017368317, -0.19217120110988617, -0.18651710450649261, 0.7297371029853821, -0.35483676195144653, 0.3570726215839386, 0.12227529287338257, -0.007888897322118282, -0.14392437040805817, 0.21560628712177277, 0.032454799860715866, -0.28745758533477783, -0.027221953496336937, 0.18977166712284088, -0.05548623949289322, -0.40971383452415466, -0.18564221262931824, 0.26154476404190063, 0.3404830992221832, 0.04720807448029518, -0.09697379916906357, -0.1611044853925705, 0.4209666848182678, 0.3441809117794037, 0.4784669280052185, -0.09428247064352036, -0.10230262577533722, 0.18135687708854675, 0.0717846155166626, -0.11853902041912079, 0.4615896940231323, 0.13951639831066132, -0.3349134922027588, -0.09882526844739914, -0.39366790652275085, 0.28977838158607483, -0.16052080690860748, -0.15090593695640564, 0.1147521585226059, -0.09363765269517899, 0.016612302511930466, -0.10858713090419769, 0.0926978662610054, 0.05299852043390274, -0.09421249479055405, -0.20861631631851196, 0.220683753490448, -0.21912571787834167, 0.28669634461402893, 0.06580265611410141, -0.31977707147598267, -0.10391327738761902, -0.03981088474392891, -0.27603742480278015, -0.5355067849159241, -0.3758500814437866, -0.36438578367233276, -0.33939042687416077, -0.4602479338645935, 0.6503050327301025, 0.0932433232665062, 0.09280108660459518, -0.07406847923994064, -0.19073985517024994, -0.1690099835395813, -0.03129275515675545, -0.16116105020046234, -0.15046846866607666, 0.1007150262594223, -0.12766778469085693, 0.17033763229846954, -0.10876674205064774, 0.10992594063282013, 0.17804719507694244, 0.17645147442817688, -0.07054130733013153, -0.1432027667760849, 0.3006899356842041, -0.036490779370069504, -0.11063355952501297, 0.428875207901001, -0.041772279888391495, 0.2700207233428955, -0.10987512767314911, 0.4261854887008667, 0.05765766650438309, -0.2869727909564972, -0.4624708890914917, -0.6538854837417603, -0.36997219920158386, 0.07734701037406921, -0.26044586300849915, -0.03707639500498772, 0.22392213344573975, -0.16091766953468323, -0.36153292655944824, -0.6032480001449585, 0.14148782193660736, -0.01178944855928421, 0.16431093215942383, 0.03083088994026184, -0.32586830854415894, -0.04124133288860321, 0.29564622044563293, 0.34536322951316833, 0.06521880626678467, 0.23152165114879608, -0.3115311861038208, -0.03193884715437889, -0.294442743062973, -0.23824980854988098, 0.009680523537099361, -0.1329083889722824, 0.14145076274871826, 0.38402169942855835, -0.07457514852285385, -0.580129086971283, -0.0928674265742302, -0.22491806745529175, -0.30631569027900696, 0.0015742451651021838, 0.13125115633010864, -0.1404396891593933, -0.29476624727249146, -0.21368063986301422, -0.09778326004743576, -0.09995520114898682, 0.15524893999099731, -0.15842445194721222, -0.09327526390552521, -0.10891077667474747, 0.04174015671014786, 0.06269703805446625, -0.022541793063282967, 0.08316580951213837, -0.16760553419589996, 0.09477242082357407, -0.22261153161525726, -0.08626725524663925, -0.40205633640289307, 0.17556661367416382, -0.27167895436286926, -0.09745083004236221, 0.14258117973804474, -0.1790120005607605, 0.10066527873277664, -0.17402419447898865, -0.09878407418727875, -0.21824128925800323, -0.12673315405845642, -0.35999855399131775, -0.5751944184303284, -0.13591910898685455, -0.336386501789093, 0.07527696341276169, -0.016577577218413353, -0.1708100140094757, -0.15433816611766815, -0.24487200379371643, 0.14846821129322052, 0.31418684124946594, 0.07973320037126541, -0.034704383462667465, -0.35828500986099243, 0.04744284227490425, 0.6689714789390564, -0.12170130759477615, -0.8345528244972229, 0.29166993498802185, -0.011972182430326939, 0.005510412622243166, 0.09337735921144485, -0.2406991720199585, 0.08909028768539429, -0.06414724886417389, 0.13330748677253723, -0.14962074160575867, -0.08373977243900299, -0.28050434589385986, 0.1149618849158287, 0.18057918548583984, -0.2300475835800171, -0.32717078924179077, -0.1542367935180664, -0.30322420597076416, -0.15767616033554077, -0.5302578806877136, -0.24192233383655548, 0.15156307816505432, 0.22017896175384521, 0.06112820282578468, -0.393261194229126, -0.036495309323072433, -0.14708834886550903, -0.27789008617401123, 0.28622445464134216, -0.1135748103260994, -0.21677951514720917, 0.11546788364648819, -0.09553811699151993, -0.034231677651405334, -0.08697879314422607, -0.0475982204079628, -0.008772430010139942, -0.055262163281440735, 0.29440611600875854, -0.23393169045448303, -0.1274300366640091, -0.020875358954072, -0.025014124810695648, 0.07433996349573135, 0.023497119545936584, 0.41661518812179565, 0.019833700731396675, 0.010640314780175686, -0.05359076336026192, 0.21929100155830383, 0.22457930445671082, 0.008572551421821117, -0.1483190655708313, -0.0908980667591095, -0.5248218774795532, 0.1900193840265274, 0.6334342360496521, 0.0945524200797081, 0.2522455155849457, 0.18543744087219238, -0.13040544092655182, -0.03840622678399086, -0.30174314975738525, 0.009662650525569916, 0.10426788032054901, 0.07486475259065628, -0.03925905376672745, 0.1278117597103119, -0.24347937107086182, -0.063114233314991, 0.17598915100097656, -0.2991926372051239, 0.21949045360088348, -0.1891505867242813, 0.18975518643856049, -0.08606795966625214, 0.3224928379058838, -0.07804033160209656, -0.08589106798171997, -0.20116190612316132, -0.12670156359672546, 0.4968913495540619, 0.22542345523834229, 0.7027488350868225, -0.08910106122493744, 0.13306215405464172, 0.06685815006494522, -0.19374185800552368, 0.10039275884628296, 0.21669791638851166, 0.008430964313447475, 0.29340416193008423, 0.3806215226650238, -0.2142888307571411, -0.07131504267454147, 0.09150718152523041, 0.0636589303612709, 0.010808722116053104, 0.1356501430273056, -0.13779664039611816, -0.2415163666009903, -0.02865983173251152, -0.10619303584098816, 0.09386780112981796, 0.3627505302429199, -0.18899960815906525, 0.34579911828041077, 0.022432424128055573, -0.6647634506225586, -0.16674719750881195, -0.4408194422721863, -0.07282494753599167, 0.046027135103940964, 0.11515142768621445, -0.14747141301631927, -0.13450157642364502, -0.2977961599826813, -0.052118849009275436, 0.06474079191684723, 0.5712727308273315, -0.26831671595573425, 0.037650447338819504, -0.3366398215293884, 0.1850087195634842, 0.07194013893604279, -0.12619177997112274, 0.02649860829114914, -0.11806274205446243, -0.16486971080303192, 0.13041538000106812, -0.09664034843444824, -0.116022489964962, 0.23338404297828674, -0.23188675940036774, -0.35768869519233704, 0.17071624100208282, 0.08552013337612152, 0.16107629239559174, -0.2818422317504883, -0.1252671778202057, -0.2716096043586731, 0.13817448914051056, -0.05722932890057564, 0.20327740907669067, -0.06178727000951767, -0.6636891961097717, -0.1825679987668991, -0.3949914574623108, -0.10559339076280594, -0.00954489130526781, -0.31146860122680664, -0.07928495854139328, -0.2807672917842865, -0.3475744426250458, -0.32583242654800415, 0.2599051296710968, -0.3069394826889038, -0.3373268246650696, -0.0534348338842392, -0.07697157561779022, -0.4326474070549011, 0.2757934629917145, -0.046504124999046326, -0.09142760187387466, 0.9243770837783813, 0.2764393091201782, -0.17807500064373016, -0.032140836119651794, 0.07201334089040756, 0.060997124761343, 0.09115830808877945, -0.06125004589557648, -0.3863661587238312, 0.16451933979988098, -0.23856550455093384, -0.22314585745334625, -0.08741465210914612, 0.2135309875011444, -0.3933386206626892, -0.0712742879986763, 0.12733297049999237, 0.010200604796409607, -0.19211061298847198, 0.07942768186330795, 0.34502455592155457, 0.27545857429504395, 0.2679682970046997, 0.8602461218833923, 0.06051736697554588, -0.5356265306472778, -0.10666701197624207, 0.33730605244636536, -0.08440282940864563, 0.13412155210971832, -0.03191747888922691, -0.19523073732852936, -0.13865207135677338, -0.027156472206115723, 0.0812235176563263, -0.14271512627601624, 0.548299252986908, -0.09585165232419968, 0.08796806633472443, 0.2269567847251892, -0.06150386855006218, 0.21335077285766602, 0.1514148861169815, -0.06947987526655197, 0.5346146821975708, -0.3062959611415863, -0.1558883786201477, -0.012146818451583385, -0.18758037686347961, 0.07170511782169342, 0.2643307149410248, -0.38702940940856934, 0.8639955520629883, -0.04759752005338669, -0.07856852561235428, 0.18912823498249054, -0.12586505711078644, 0.15908843278884888, 0.19535425305366516, -0.10818555951118469, -0.03906700760126114, -0.15114116668701172, 0.26275813579559326, 0.2149185836315155, -0.017180336639285088, -0.014950031414628029, 0.054143182933330536, 0.01636187732219696, -0.021788422018289566, 0.04309792444109917, 0.01537927147001028, 0.03697463497519493, 0.09156963229179382, 0.19530193507671356, -0.13637866079807281, 0.1587563157081604, 0.27630719542503357, -1.2719353437423706, 0.13652335107326508, 1.18711256980896, -0.02638106793165207, 0.11726109683513641, 0.06292956322431564, 0.3000662326812744, -0.1254095584154129, 0.028068501502275467, 0.0056517282500863075, -0.005892978515475988, 0.0013476142194122076, -0.03694520145654678, -0.4812632203102112, -0.1399770826101303, -0.1467110961675644, 0.16716739535331726, 0.023119812831282616, 0.09947850555181503, -0.06802259385585785, 0.07649221271276474, -0.04190526157617569, 0.05973959341645241, 0.1396196037530899, 0.10691587626934052, -0.01662268303334713, -0.17145715653896332, 0.08532604575157166, -0.1351848691701889, -0.4932599365711212, -0.16179177165031433, 1.817929744720459, -0.15430018305778503, 0.3961988687515259, 0.007116622757166624, 0.3336673080921173, 0.18976634740829468, 0.40644314885139465, -0.01114758662879467, -0.5656431317329407, 0.6852605938911438, 0.08654525130987167, -0.06850709021091461, -0.3740765452384949, -0.13362383842468262, 0.1749112457036972, -0.02007117308676243, -0.21691131591796875, 0.08389636874198914, 0.09237241744995117, -0.14972415566444397, -0.2730524241924286, 0.03373910114169121, 0.2611393928527832, 0.14304068684577942, 0.5198865532875061, -0.15288853645324707, 0.18434664607048035, -0.08016295731067657, 0.00579133490100503, -0.13539080321788788, -0.09878368675708771, 0.26153692603111267, -0.07996571809053421, 0.29862794280052185, -0.11932918429374695, 0.07026279717683792, 0.0889749825000763, -0.07286379486322403, -0.06678450852632523, -0.014219559729099274, -0.04328812658786774, -0.0031564710661768913, -0.17132748663425446, -0.2770341634750366, -0.047621674835681915, -0.15231767296791077, -0.20903778076171875, -0.0349167175590992, -0.13084816932678223, -0.029684429988265038, 0.6327425241470337, -0.14725591242313385, -0.7621277570724487, -0.24237090349197388, 0.316615492105484, 0.10540571063756943, -0.08991453796625137, 0.011750748381018639, 0.04202849045395851, 0.09012408554553986, 0.13494610786437988, 0.11242549866437912, -0.16745838522911072, 0.02111915871500969, 0.009527603164315224, -0.34044235944747925, -0.0333712212741375, 0.0344213992357254, -0.23443074524402618, 0.055342406034469604, -0.07163642346858978, 0.043344296514987946, -0.01720835082232952, -0.35210153460502625, -0.13434411585330963, -0.27767738699913025, 0.0657665804028511, -1.0921348333358765, 0.04867878183722496, 1.028747320175171, -0.2535720467567444, 0.12758921086788177, 0.16801010072231293, -0.34377962350845337, 0.14807727932929993, 0.002702196827158332, -0.03808903694152832, -0.046667151153087616, 0.1465277522802353, 0.7353296875953674, -0.22164836525917053, -0.23667241632938385, -0.14400354027748108, 0.3242311477661133, -0.09804179519414902, 0.19147925078868866, 0.043876878917217255, -0.13797058165073395, 0.11799149960279465, 0.1434018909931183, 0.08119051903486252, -0.12139320373535156, 0.24499374628067017, -0.19016489386558533, 0.5280072093009949, 0.11965145170688629, -0.3397639989852905, 0.11027592420578003, -0.14690232276916504, 0.07038310915231705, -0.32077762484550476, -0.06377875804901123, 0.10337838530540466, -0.42009344696998596, -0.05148610845208168, 0.2890603244304657, -0.1712585985660553, -0.38371989130973816, -0.010668342933058739, -0.17157140374183655, -0.08771029114723206, -0.017231374979019165, -0.497549444437027, 0.07504981011152267, 0.02260035276412964, 0.2065022587776184, -0.010761152021586895, 0.06345801800489426, 0.08703339844942093, -0.21131502091884613, 0.09847764670848846, 0.1721683293581009, -0.09076289087533951, -0.23544679582118988, 0.004089081659913063, -0.4973839819431305, -0.18909455835819244, -0.24418926239013672, -0.05160421133041382, -0.1070292741060257, 0.05874425172805786, -0.012991477735340595, -0.050531450659036636, -0.13089007139205933, 0.10826758295297623, 0.13274085521697998, 0.0891667976975441, -0.18067492544651031, -0.1307913362979889, -0.32402101159095764, -0.3692019581794739, -0.14776957035064697, -0.2871355414390564, 0.08314492553472519, 0.16888609528541565, 0.17688603699207306, -0.15810559689998627, -0.03688713535666466, -0.7055423855781555, 0.24849092960357666, 0.7145242691040039, 0.021175870671868324, 0.6837042570114136, 0.08673958480358124, -0.04653976485133171, -0.09126517176628113, 0.04696910083293915, 0.09286515414714813, 0.14022646844387054, -0.14750804007053375, 0.22808273136615753, -0.0425756461918354, 0.1503549963235855, 0.2054082453250885, -0.14867407083511353, 0.3437584638595581, 0.22524267435073853, -0.12034157663583755, 0.1789766550064087, -0.4546106457710266, 0.12850646674633026, 0.38149720430374146, 0.14436152577400208, 0.26481324434280396, 0.3025665879249573, -0.07172474265098572, 0.06801670789718628, 0.06263473629951477, -0.20762448012828827, -0.08918849378824234, -0.05642208829522133, 0.11157708615064621, 0.005435481201857328, -0.014073598198592663, -0.06593869626522064, 0.22433924674987793, 0.1324683129787445, 0.010825823061168194, 0.6512089967727661, -0.1713259220123291, 0.3205820322036743, -0.32330411672592163, 0.028403203934431076, 0.10275208950042725, -0.10767985135316849, 0.4472225606441498, -0.27783575654029846, 0.15071436762809753, -0.05886131152510643, 0.019648980349302292, 0.11542501300573349, -0.1482466757297516, 0.31771641969680786, 0.17194132506847382, 0.06159540265798569, -0.2955600917339325, -0.527518630027771, 0.053526122123003006, 0.02696298435330391, -0.14332866668701172, 0.41852980852127075, -0.04557906836271286, 0.0015518352156504989, 0.10377321392297745, 0.10439256578683853, 0.22036170959472656, 0.1340859979391098, 0.0511108860373497, -0.3745873272418976, 0.11006980389356613, 0.3777022957801819, 0.011013236828148365, -0.020430123433470726, -0.4117625951766968, 0.20206576585769653, 0.28603705763816833, -0.16841934621334076, -0.0063278512097895145, -0.08821653574705124, -0.3868381083011627, -0.09737455099821091, 0.33746394515037537, 0.01096439827233553, -0.05447123944759369, 0.21231989562511444, -0.0361592061817646, -0.1044328585267067, -0.018453698605298996, -0.15696875751018524, -0.0016254981746897101, 0.011527047492563725, -0.32958173751831055, -0.12007918208837509, -0.21714863181114197, 0.0771738663315773, 0.44233691692352295, -0.009483112953603268, 0.3957255482673645, 0.508309006690979, -0.2942604124546051, 0.17456135153770447, -0.056722793728113174, 0.2385142743587494, 0.19951371848583221, -0.055076926946640015, 0.02713906578719616, -0.8941702842712402, -0.05477292463183403, 0.6569980382919312, 0.01566736213862896, 0.39883631467819214, 0.06566356867551804, -0.04224279895424843, 0.14086970686912537, -0.02102998085319996, -0.11561130732297897, 0.0889412984251976, 0.28577789664268494, 0.1711435317993164, -0.24931469559669495, 0.08599163591861725, -0.10600727796554565, -0.41780197620391846, 0.023495806381106377, -0.11741916835308075, -0.6238316297531128, 0.2695314586162567, -0.6009905338287354, -0.15566837787628174, -0.13093222677707672, 0.1950763463973999, 0.18073038756847382, 0.2525472640991211, -1.0730869770050049, 0.08202475309371948, 1.2256945371627808, -0.040437180548906326, -0.14040566980838776, -0.09411396831274033, -0.2341967672109604, 0.03481590375304222, 0.03724455460906029, 0.1155211552977562, 0.21809671819210052, -0.13103064894676208, -0.3943186104297638, 1.1318514347076416, -0.13760694861412048, 0.13955773413181305, -0.26344946026802063, -0.1659744828939438, 0.043847281485795975, 0.2735491394996643, -0.16467079520225525, 0.20748360455036163, 0.06277436017990112, 0.01502991933375597, -0.2539859116077423, 0.010165402665734291, -0.1949544996023178, 0.08470509201288223, -0.006436179392039776, -0.2930349111557007, -0.014483703300356865, 0.37145742774009705, -0.15977886319160461, -0.06614741683006287, -0.10042669624090195, -0.31490570306777954, -0.12444668263196945, -0.15930204093456268, -0.3029649555683136, 0.36345383524894714, 0.1822364777326584, -0.035579048097133636, -0.2887223958969116, -0.07928962260484695, -0.09489719569683075, -0.3398389220237732, -0.20117056369781494, -0.4688480794429779, -0.3126203715801239, 0.1419076919555664, 0.2110155075788498, 0.07287862151861191, 0.4366030991077423, 0.1063603088259697, 0.0809779018163681, -0.024559130892157555, -0.4366028904914856, -0.8684338331222534, -0.37833186984062195, 0.06661003828048706, 0.14211426675319672, -0.21050585806369781, -0.06278063356876373, -0.0006659100763499737, -0.11437134444713593, 0.10359910130500793, -0.033839885145425797, 0.8959601521492004, 0.36278626322746277, 0.00550476461648941, -0.1869770735502243, -0.19522811472415924, 0.4145830273628235, 0.00255045248195529, 0.061358775943517685, -0.15206405520439148, -0.25479987263679504, -0.15173670649528503, 0.01680959202349186, -0.22632789611816406, -0.4179304540157318, 0.7360017895698547, -0.11406464874744415, 0.030356992036104202, -0.1754639595746994, 0.31495171785354614, 0.20880025625228882, -0.04149074852466583, -0.05970292538404465, -0.1025804728269577, 0.012333608232438564, -0.012860391288995743, -0.04095190018415451, 0.2725900113582611, 0.3356819748878479, -0.06191205605864525, 0.36388206481933594, -0.14446787536144257, 0.21499881148338318, -0.13835550844669342, 0.3600308895111084, 0.07217862457036972, 0.16984237730503082, 0.0417945459485054, 0.031026741489768028, -0.30319395661354065, 0.23774760961532593, -0.08204967528581619, 1.3086434602737427, 0.1396118700504303, -0.6347189545631409, 0.20823563635349274, -0.24052028357982635, 0.03965197131037712, -0.0204346664249897, 0.0945606604218483, 0.013607234694063663, 0.09945487976074219, 0.16542519629001617, -0.359311580657959, 0.44492021203041077, -0.11195272207260132, 0.34438395500183105, -0.4133427143096924, 0.036155086010694504, -0.11602971702814102, 0.0419798381626606, 0.07496489584445953, 0.35348185896873474, 0.4168574810028076, -0.44166451692581177, -0.05814094468951225, -0.1333557665348053, -0.06260103732347488, 0.19114331901073456, -0.3329567313194275, -0.14720918238162994, -0.1351272463798523, 0.09796538203954697, 0.14996692538261414, -0.0411798320710659, 0.07654087245464325, 0.03696460276842117, -0.043162424117326736, -0.27533242106437683, 0.004801255185157061, -0.1580704152584076, -0.2652857005596161, 0.14905424416065216, -0.12378662824630737, -0.09476430714130402, 0.2839825451374054, -0.020933492109179497, -0.07119134068489075, 0.4191789925098419, -0.2014879286289215, 0.1596522480249405, 0.14096322655677795, 0.09401264041662216, -0.12085837870836258, 0.24028944969177246, -0.0046768286265432835, 0.28797149658203125, 0.061314087361097336, 0.6233363151550293, 0.16780152916908264, -0.10633326321840286, -0.162319153547287, -0.05893050506711006, -0.023746946826577187, 0.0881643146276474, 0.2524402439594269, -0.11433950066566467, -0.24700184166431427, -0.30417826771736145, -0.5320068001747131, 0.4036252796649933, 0.003031607251614332, 0.4037644565105438, -0.07385512441396713, -0.28893622756004333, -0.22841143608093262, -0.08044451475143433, 0.14156238734722137, -0.10553403943777084, 0.11797585338354111, -0.21772238612174988, -0.12907393276691437, 0.31460508704185486, 0.19226881861686707, -0.08952299505472183, 0.31606176495552063, 0.03740612044930458, 0.2587307393550873, -0.031364597380161285, -0.020122842863202095, 0.10363298654556274, 0.03280559182167053, 0.07348840683698654, 0.14158771932125092, -0.09306129068136215, -0.15302225947380066, -0.4666939973831177, 0.0951225608587265, 0.07901205867528915, 0.26708152890205383, -0.06331153213977814, -0.008328704163432121, -0.1532888114452362, -0.17211966216564178, 0.09052447229623795, -0.11809146404266357, -0.29577136039733887, -0.20710396766662598, 0.09066066145896912, -0.3853512704372406, 0.39514482021331787, -0.1685459315776825, -0.07637152820825577, 0.009741599671542645, 0.005674203857779503, -0.08369020372629166, -0.0341297946870327, 0.10469408333301544, -0.1888546198606491, -0.06724900752305984, 0.053583599627017975, -0.025669284164905548, -0.19213788211345673, 0.1943434327840805, -0.1676553189754486, -0.005597781389951706, -0.3283315896987915, 0.09622889757156372, -0.08812934905290604, -0.1805419921875, 0.1998850256204605, -0.3133946657180786, -0.1660640984773636, 0.23045040667057037, 0.03443657234311104, -0.02252032607793808, 0.060862235724925995, -1.3121517896652222, 0.23509125411510468, 1.1259160041809082, 0.17868293821811676, 0.6408835053443909, 0.11581392586231232, 0.00658200029283762, 0.0814903974533081, -0.06269051134586334, 0.03214680030941963, -0.06671775877475739, 0.29639288783073425, 0.2533629536628723, 0.3221794366836548, 0.0912836492061615, -0.29619336128234863, -0.21555593609809875, -0.07784640789031982, -0.6483643651008606, 0.09387415647506714, -0.17922057211399078, 0.16634435951709747, 0.017517440021038055, 0.43611860275268555, -0.09405308961868286, 0.154277965426445, 0.39817366003990173, -0.28657838702201843, 0.25208544731140137, 0.1354118436574936, -0.29726269841194153, 0.8827885389328003, 0.006110892165452242, -0.04816792160272598, -0.056846946477890015, 0.12222616374492645, -0.01103943306952715, -0.0547044612467289, 0.23802612721920013, -0.7337837219238281, 0.3814127445220947, 0.24411258101463318, -0.07631587982177734, -0.21376435458660126, -0.10797902196645737, -0.09286972135305405, 0.05078486353158951, -0.04013848304748535, 0.0645943209528923, 0.1339067965745926, 0.23242755234241486, 0.23661111295223236, -0.08910258859395981, 0.5071782469749451, 0.4525095820426941, 0.3697984218597412, -0.14005731046199799, 0.017193153500556946, -0.0746980831027031, -0.055070020258426666, -0.064182810485363, -0.08843614161014557, 0.031135238707065582, -0.1430882215499878, 0.049425892531871796, 0.10621693730354309, 0.5065589547157288, 0.21724076569080353, -0.3857141435146332, -0.03992665559053421, 0.18336515128612518, -0.30984365940093994, 0.7902106046676636, -0.04342612251639366, -0.30303433537483215, -0.2583002746105194, -0.32790863513946533, -0.15893925726413727, -0.054041776806116104, -0.26598647236824036, -0.36201658844947815, -0.3462789058685303, -0.09256941080093384, 0.8446299433708191, -0.09240085631608963, -0.04983597621321678, -0.0011086489539593458, 0.03316384553909302, -0.05951211601495743, 0.023891044780611992, 0.04703044518828392, 0.3858548700809479, -0.22535672783851624, 0.06861831992864609, 0.5862796306610107, -0.15404744446277618, 0.1242220550775528, -0.3906255066394806, 0.04914643615484238, -0.10759280622005463, 0.3147887885570526, 0.3300558924674988, 0.14507338404655457, -0.0832592025399208, -0.21810971200466156, -0.16695834696292877, -0.06851188838481903, 0.41621100902557373, 0.6411786079406738, -0.14345015585422516, -0.26976585388183594, -0.01439316663891077, 0.20084992051124573, 0.0892474502325058, -0.025455225259065628, 0.08562906086444855, -0.011153437197208405, 0.15888172388076782, -0.08468376100063324, -0.1707850694656372, 0.0964377149939537, 0.016726283356547356, 0.0401286818087101, 0.20097729563713074, 0.09748231619596481, 0.11997072398662567, 0.29013410210609436, -0.0031573937740176916, 0.09792190790176392, 0.4078475832939148, -0.08141429722309113, -0.1263665407896042, -0.4351312220096588, -0.11916623264551163, -0.0015495853731408715, -0.558927059173584, -0.05719171091914177, 0.09473482519388199, 0.07961481064558029, 0.05223763734102249, -0.008427298627793789, 0.0979800596833229, 0.10143055766820908, 0.32218486070632935, -0.0856110230088234, 0.08563926070928574, -0.06056709215044975, 0.06492392718791962, 0.353226900100708, -0.20242805778980255, -0.09644851088523865, 0.36232125759124756, -0.05163939669728279, 0.006057086866348982, 0.2937208116054535, -0.06505583971738815, 0.3770202398300171, 0.11370377242565155, 0.03873082622885704, -0.2281755954027176, 0.28548121452331543, -0.007102427072823048, 0.1513381004333496, -0.018077483400702477, -0.26924359798431396, -0.05690596625208855, 0.48902952671051025, -0.1286739706993103, -0.20088034868240356, -0.007503957021981478, 0.12294488400220871, 0.12509989738464355, 0.0007746928604319692, -0.2355799823999405, 0.2752822935581207, 0.38532647490501404, 0.17271660268306732, 0.2869301438331604, -0.19977301359176636, 0.1765011101961136, -0.02135121263563633, 0.4248419404029846, -0.20120170712471008, -0.11539855599403381, -0.22175493836402893, -0.00495185749605298, -0.30769026279449463, 0.40396928787231445, -0.20512546598911285, -0.7987135648727417, -0.11271797865629196, 0.6360306143760681, 0.032770246267318726, 0.40102750062942505, 0.016293667256832123, 0.11746670305728912, -0.21499580144882202, -0.04996966943144798, -0.02714511938393116, 0.07440400123596191, 0.02000829577445984, -0.14539594948291779, 0.413897305727005, 0.07110825181007385, -0.5493595004081726, -0.17887355387210846, 0.009306779131293297, -0.12071104347705841, 0.41940388083457947, -0.037321072071790695, -0.16598831117153168, 0.07289619743824005, -0.06976155191659927, 0.10687366873025894, -0.1621202677488327, 0.17647911608219147, 0.5487129092216492, -0.05500788614153862, -0.16812019050121307, 0.08729832619428635, -0.05773942917585373, 0.049608588218688965, 0.18696396052837372, 0.048361606895923615, -0.1947411298751831, -0.18680007755756378, 0.17432481050491333, -0.07654795795679092, -0.0877336636185646, 0.33718186616897583, -0.016678497195243835, -0.1918354630470276, 0.39553239941596985, -0.10216410458087921, -0.26811712980270386, -0.14827919006347656, 0.10845955461263657, 0.4784996807575226, -0.05186241492629051, -0.1674741804599762, 0.010237563401460648, -0.2530437111854553, 0.10408446937799454, -0.9710333347320557, -0.1630561649799347, 0.5301152467727661, 0.18407219648361206, 0.013478510081768036, -0.2885412275791168, 0.017017489299178123, -0.11054422706365585, -0.11796746402978897, -0.1693398803472519, 0.10080752521753311, -0.23440659046173096, -0.03698977082967758, -0.3789776861667633, 0.13059435784816742, 0.22262981534004211, -0.00612066313624382, 0.07724656164646149, 0.1306363195180893, -0.25080975890159607, 0.05138011276721954, -0.44808921217918396, 0.1468808352947235, 0.0510057769715786, 0.02438216470181942, 0.22325380146503448, -0.10322776436805725, 0.1559833586215973, -0.12015574425458908, -0.6231018900871277, 0.1817491352558136, -0.009774784557521343, 0.056721560657024384, 0.009557398036122322, -0.06382126361131668, 0.027336131781339645, 0.023825671523809433, -0.02691396325826645, -0.021959498524665833, 0.034357376396656036, -0.04801667854189873, -0.02243657596409321, -0.05805394798517227, 0.07577575743198395, -0.07347261160612106, 0.047434933483600616, -0.023548997938632965, -0.09439650923013687, 0.0021001542918384075, 0.12836983799934387, -0.11001749336719513, -0.048137836158275604, 0.09946930408477783, -0.1044132187962532, -0.017961446195840836, -0.010623788461089134, -0.05758783966302872, -0.03220633417367935, -0.07092739641666412, -0.025465629994869232, -0.07039634138345718, -0.143302783370018, -0.07442108541727066, -0.10231290012598038, -0.024336516857147217, 0.09355666488409042, 0.006551795173436403, 0.04916858673095703, -0.11925036460161209, 0.018373580649495125, -0.004624811001121998, 0.06843648850917816, 0.02126898244023323, -0.025808842852711678, -0.00727811036631465, 0.02447158470749855, -0.040986839681863785, -0.04517528414726257, -0.005666028708219528, -0.021348295733332634, -0.029136991128325462, 0.00893368013203144, 0.025899892672896385, -0.0464140921831131, 0.0381891205906868, -0.027305660769343376, 0.02476363815367222, -0.15201131999492645, 0.014390544034540653, 0.011479164473712444, -0.037983473390340805, -0.09289899468421936, 0.04155965521931648, -0.0047911242581903934, 0.008812232874333858, -0.0841863602399826, 0.2238033413887024, 0.028935346752405167, -0.13483554124832153, 0.018435578793287277, -0.15894608199596405, 0.03794126957654953, 0.2528853416442871, 0.17024564743041992, 0.24455316364765167, -0.1914670169353485, -0.008036796003580093, -0.22951774299144745, -0.018396668136119843, 0.10313291847705841, 0.2197793424129486, 0.08438698947429657, -0.20395253598690033, -0.07639561593532562, -0.011639081872999668, 0.05556366592645645, -0.13181477785110474, 0.05100594460964203, 0.169587180018425, 0.08489919453859329, -0.0415368527173996, 0.026189357042312622, 0.0805458351969719, -0.4016873240470886, 0.21969856321811676, 0.31361815333366394, -0.20639710128307343, -0.09365635365247726, 0.0501350574195385, -0.32867223024368286, -0.16071397066116333, -0.2698972821235657, 0.02157309651374817, -0.028510965406894684, -0.031609129160642624, 0.2384113222360611, 0.22645984590053558, -0.29338496923446655, -0.16107648611068726, 0.22271983325481415, -0.3757615089416504, 0.034344762563705444, -0.3956316113471985, 0.022015970200300217, -0.09572198987007141, -0.31543928384780884, -0.18079820275306702, 0.08334067463874817, -0.21256548166275024, -0.05532241240143776, 0.14010655879974365, 0.0634763166308403, 0.00854506902396679, -0.11094023287296295, -0.10490142554044724, -0.24450157582759857, -0.20965676009655, 0.08210824429988861, 0.24473819136619568, 0.1412803679704666, -0.2399398386478424, 0.15127138793468475, 0.2820209264755249, -0.027645988389849663, 0.03110416792333126, -0.03187965601682663, -0.1665792465209961, -0.06323010474443436, 0.254098117351532, -0.05470273643732071, -0.050328560173511505, -0.04193245619535446, -0.05392265319824219, 0.004727522376924753, 0.1902281492948532, -0.19603435695171356, -0.3899550139904022, 0.1976732611656189, -0.035050179809331894, 0.036491960287094116, -0.0507831834256649, -0.1387733519077301, -0.010771185159683228, 0.2612459361553192, 0.34490638971328735, 0.11584000289440155, -0.20821651816368103, 0.004365887492895126, -0.39390358328819275, 0.242638498544693, -0.12007143348455429, -0.03683610260486603, -0.01584954373538494, -0.1833852380514145, 0.2144528031349182, 0.11872225999832153, -0.09886788576841354, 0.21681928634643555, -0.0749744102358818, 0.25408321619033813, -0.24345728754997253, -0.2627611458301544, 0.008279720321297646, 0.19302210211753845, -0.4432602822780609, 0.25969383120536804, -0.04915925860404968, 0.028923409059643745, 0.3341650366783142, -0.3738744854927063, 0.19506092369556427, -0.13326220214366913, -0.06406114995479584, 0.1506398469209671, -0.1881812959909439, -0.11984660476446152, 0.07194632291793823, -0.10722704976797104, -0.2704077661037445, -0.025008616968989372, -0.2570045590400696, -0.10438529402017593, 0.036323584616184235, 0.010856375098228455, 0.1665617823600769, -0.05754920840263367, 0.4404805302619934, 0.24739044904708862, -0.010099334642291069, -0.21491681039333344, -0.12241410464048386, 0.22195430099964142, 0.17232584953308105, 0.06051674857735634, 0.07856640964746475, 0.029088474810123444, 0.10905122756958008, -0.25626054406166077, -0.06641580164432526, -0.07951224595308304, 0.20622572302818298, 0.21618396043777466, -0.12619754672050476, -0.15656918287277222, 0.13400407135486603, 0.0263493824750185, -0.1270531415939331, 0.03297726437449455, -0.13719508051872253, -0.3290596604347229, 0.058807872235774994, 0.07620188593864441, -0.11827308684587479, 0.0587628036737442, 0.06935060024261475, -0.1327478140592575, 0.05176781117916107, -0.0895405039191246, 0.34610897302627563, -0.02683853730559349, -0.12588725984096527, 0.08194120228290558, -0.21862173080444336, -0.28618600964546204, -0.20608127117156982, -0.36288517713546753, 0.019195159897208214, -0.36723506450653076, 0.050120942294597626, 0.05784222111105919, -0.07688191533088684, 0.10048068314790726, 0.11511048674583435, 0.2134772539138794, 0.18580803275108337, 0.2722817361354828, -0.28776901960372925, -0.09232725948095322, -0.013255163095891476, -0.016573093831539154, 0.21617451310157776, -0.0342685841023922, 0.11021310091018677, -0.006180872675031424, 0.014519520103931427, 0.031622398644685745, 0.10147836804389954, 0.028092794120311737, -0.009771487675607204, 0.17427527904510498, 0.12439248710870743, -0.059627387672662735, -0.24667778611183167, 0.04880781099200249, -0.07681503891944885, -0.1236414983868599, 0.20396903157234192, 0.20270639657974243, -0.05948739871382713, 0.07138686627149582, 0.3034495413303375, -0.16175244748592377, -0.053437139838933945, -0.0758569985628128, 0.16015489399433136, 0.18798838555812836, 0.25125986337661743, -0.07669905573129654, -0.012368920259177685, 0.007506328634917736, -0.008969292975962162, 0.1353892683982849, 0.05519238859415054, 0.2527283728122711, 0.004592224955558777, 0.13667212426662445, -0.2514078915119171, -0.06285439431667328, 0.2489042431116104, 0.03509969264268875, -0.16770565509796143, -0.42458096146583557, -0.21002279222011566, -0.3878754675388336, 0.2041396200656891, 0.1512582153081894, 0.14127951860427856, -0.17272788286209106, -0.24705323576927185, -0.07919569313526154, 0.0935627818107605, -0.4631287157535553, -0.19568391144275665, -0.08970422297716141, 0.16576224565505981, 0.10269809514284134, -0.02955550141632557, -0.021218424662947655, 0.011656773276627064, -0.08177197724580765, -0.08391279727220535, -0.05690845474600792, -0.27716511487960815, 0.0994034931063652, -0.11797752976417542, -0.1491822749376297, -0.020456893369555473, 0.0813702791929245, -0.050325214862823486, 0.10675852000713348, -0.18434657156467438, -0.334248811006546, -0.3172377347946167, -0.4081490933895111, 0.030155042186379433, -0.02784799039363861, 0.06116730347275734, -0.33240920305252075, 0.16892805695533752, 0.05552775785326958, -0.02509784698486328, -0.0037453421391546726, 0.13136573135852814, 0.08728864789009094, -0.03251902386546135, -0.03377239778637886, -0.11014415323734283, -0.09508732706308365, -0.053609978407621384, 0.06891588121652603, -0.13934776186943054, -0.04390294849872589, -0.1204850822687149, 0.021096881479024887, 0.050525665283203125, -0.16324429214000702, 0.11657578498125076, -0.19530989229679108, 0.1777353435754776, 0.24877052009105682, 0.1901637315750122, 0.43894198536872864, -0.013446154072880745, 0.04375667870044708, -0.15192252397537231, 0.006827032193541527, 0.10026749223470688, 0.47506168484687805, -0.5161245465278625, 0.05896983668208122, 0.10084989666938782, -0.09563097357749939, -0.3381848931312561, -0.16203002631664276, -0.182743102312088, 0.14043474197387695, -0.09566429257392883, -0.2884800136089325, -0.017978737130761147, -0.03354567289352417, 0.3956232964992523, -0.16211088001728058, 0.15691834688186646, -0.06979210674762726, 0.13008825480937958, 0.37921303510665894, -0.09348175674676895, -0.0919758677482605, 0.0534631721675396, -0.004113760311156511, -0.081353560090065, 0.02850632183253765, 0.4731464385986328, 0.3309395909309387, -0.32266783714294434, -0.061846427619457245, 0.14276964962482452, 0.1789773851633072, -0.1699042022228241, 0.05496511235833168, -0.13078778982162476, 0.1469154804944992, 0.0016835868591442704, 0.09465277194976807, 0.14691880345344543, 0.03629414364695549, -0.08983708173036575, 0.08368217945098877, -0.1851862072944641, 0.12876297533512115, 0.2877821624279022, 0.09171891212463379, -0.10714264214038849, 0.11494942754507065, 0.11710306257009506, -0.07287582010030746, 0.017249785363674164, -0.2561178505420685, -0.10390213131904602, 0.17710822820663452, 0.038226645439863205, 0.09580735117197037, 0.11089430749416351, -0.08860708028078079, 0.17734414339065552, -0.16850361227989197, 0.0015376443043351173, -0.11792541295289993, -0.07768422365188599, -0.3032641112804413, -0.07529272139072418, -0.09492649883031845, 0.0006232297164388001, -0.08841989189386368, -0.08845203369855881, 0.040662288665771484, 0.17461788654327393, -0.07480612397193909, -0.1840152144432068, 0.04264673963189125, -0.10454758256673813, -0.40579676628112793, -0.09266966581344604, 0.09450846165418625, -0.22923608124256134, 0.0021321626845747232, -0.06278037279844284, 0.05360092967748642, 0.004649594891816378, 0.007557278033345938, -0.191640704870224, -0.11512120068073273, -0.0051625012420117855, 0.0791797935962677, -0.06276438385248184, -0.1866895854473114, 0.019612478092312813, 0.03319127485156059, 0.0557342991232872, 0.03987466171383858, 0.12968455255031586, -0.30970045924186707, 0.0635080337524414, -0.09897184371948242, -0.12707318365573883, -0.11685862392187119, -0.3204698860645294, 0.03950531408190727, -0.17853151261806488, -0.06690403819084167, -0.07481541484594345, -0.188564270734787, 0.2684706449508667, -0.2754165530204773, 0.04399583488702774, -0.325330525636673, -0.06457625329494476, 0.18394142389297485, -0.05508652701973915, 0.33637872338294983, 0.11676739901304245, 0.25801917910575867, -0.11379589885473251, -0.063225656747818, 0.15535764396190643, -0.028061725199222565, 0.04510480910539627, -0.2241252213716507, -0.12658146023750305, 0.21527913212776184, 0.10096634179353714, 0.03936414420604706, 0.02551313303411007, 0.02969335950911045, 0.04425830394029617, -0.011986937373876572, -0.07679159939289093, 0.10469495505094528, 0.24095989763736725, 0.16628824174404144, 0.05879370868206024, 0.09118033945560455, 0.17765924334526062, 0.13252192735671997, 0.18706083297729492, 0.33200135827064514, 0.04970898851752281, -0.3817773461341858, 0.03584015369415283, -0.022504368796944618, -0.0143181923776865, -0.2504405677318573, -0.13922278583049774, -0.008532444946467876, 0.23879046738147736, -0.06461113691329956, -0.05086130276322365, -0.12196532636880875, 0.12627339363098145, -0.17709529399871826, 0.025565162301063538, 0.02967996709048748, 0.1363118439912796, 0.01961689628660679, -0.10889849811792374, -0.1257217675447464, -0.03764034062623978, -0.030359243974089622, -0.2463829070329666, 0.22590291500091553, -0.022518767043948174, -0.0748114287853241, 0.004876041319221258, -0.07444412261247635, -0.013823176734149456, 0.034706223756074905, 0.11126241832971573, 0.1257757991552353, -0.09834665060043335, 0.029201624915003777, 0.1325346976518631, -0.002347223460674286, -0.08870433270931244, 0.03125125914812088, -0.0023429531138390303, 0.08528844267129898, 0.0639854148030281, -0.10713791847229004, 0.00643664738163352, 0.0366961732506752, 0.07139331847429276, -0.04864216968417168, -0.14585240185260773, 0.038111310452222824, 0.17705263197422028, 0.2797319293022156, -0.0874732956290245, 0.12503239512443542, -0.097536601126194, -0.004325226414948702, -0.09376953542232513, -0.30448630452156067, 0.007656635716557503, 0.011539312079548836, 0.03755301237106323, -0.008753675036132336, -0.12154031544923782, -0.20076686143875122, -0.13833007216453552, 0.0853860080242157, -0.05201081186532974, -0.07546095550060272, 0.2732928693294525, 0.1355775147676468, 0.12151452898979187, 0.1327616274356842, -0.06909311562776566, -0.16559696197509766, 0.05672020465135574, -0.26330724358558655, 0.15368947386741638, 0.1827717274427414, 0.13601398468017578, 0.12439204752445221, -0.002341614104807377, 0.051829222589731216, 0.23114298284053802, 0.02573128044605255, -0.06723298877477646, -0.041603997349739075, 0.07085900008678436, -0.05997317284345627, -0.3781035244464874, -0.24672798812389374, 0.26422980427742004, -0.192912757396698, 0.1922774612903595, 0.0382557287812233, 0.050876084715127945, 0.22042864561080933, -0.047469835728406906, -0.18534663319587708, 0.015049824491143227, -0.13221603631973267, 0.009240295737981796, -0.09437844157218933, -0.011501186527311802, -0.26523810625076294, 0.17578282952308655, 0.014433365315198898, 0.0165123138576746, 0.111427441239357, 0.08287587761878967, 0.0246263537555933, 0.26333582401275635, 0.004613626282662153, -0.07271663099527359, -0.18186631798744202, 0.033728063106536865, -0.026035115122795105, 0.21099022030830383, 0.24120663106441498, 0.16690827906131744, 0.028495676815509796, -0.042653415352106094, -0.23342858254909515, -0.039066947996616364, 0.013418948277831078, 0.42141109704971313, 0.3436134159564972, 0.1326824277639389, -0.11604102700948715, 0.14053194224834442, 0.2750152349472046, 0.0674116462469101, 0.047502342611551285, 0.1247275099158287, -0.003943248186260462, -0.1823609322309494, 0.035779669880867004, 0.31123265624046326, -0.1418188065290451, -0.10601882636547089, -0.2058049738407135, 0.05548645555973053, -0.020313741639256477, 0.10873562097549438, -0.09389366954565048, 0.03611544519662857, 0.03529902920126915, 0.12768496572971344, 0.37085726857185364, -0.05503901466727257, 0.1430184245109558, -0.2914806306362152, 0.03279929980635643, -0.10704239457845688, -0.07911854982376099, -0.07143937051296234, -0.0006328835152089596, 0.13749459385871887, 0.1194380521774292, 0.011265513487160206, 0.28179872035980225, 0.07773755490779877, 0.3089115023612976, 0.12594299018383026, 0.1278378665447235, -0.024714557453989983, -0.004805898759514093, 0.21984688937664032, -0.14786097407341003, 0.17365030944347382, -0.09107360243797302, 0.23889756202697754, -0.257592111825943, 0.25028181076049805, 0.06957954913377762, 0.06888821721076965, 0.04448763653635979, 0.20358841121196747, 0.09629751741886139, 0.17353542149066925, 0.032556500285863876, -0.09312902390956879, 0.0030257233884185553, -0.06697206944227219, -0.045364681631326675, 0.15976443886756897, -0.007532800082117319, -0.09122423827648163, -0.25206679105758667, -0.2856278717517853, -0.03377935290336609, 0.08531507104635239, -0.6714004278182983, 0.5683392882347107, 0.1145474910736084, 0.1030348688364029, 0.05634347349405289, 0.02600683644413948, 0.07389631867408752, -0.20353952050209045, -0.03640841692686081, -0.1523953676223755, 0.1952270269393921, 0.11950279772281647, 0.23457305133342743, -0.1698029339313507, -0.08967559784650803, 0.13251212239265442, 0.0037955075968056917, 0.025686398148536682, -0.06738392263650894, -0.08439526706933975, -0.2766077220439911, 0.4038587808609009, 0.08059444278478622, 0.1285739541053772, 0.30866438150405884, 0.0351017601788044, 0.13030841946601868, 0.03381713479757309, 0.29820188879966736, 0.10552749782800674, 0.062188368290662766, 0.2520144581794739, 0.2441122680902481, -0.2710261940956116, 0.20930436253547668, 0.23177573084831238, -0.26119130849838257, -0.06382907927036285, -0.16227403283119202, 0.043461382389068604, 0.13278993964195251, -0.18089556694030762, -0.012404617853462696, 0.12241862714290619, 0.019781311973929405, -0.0458470918238163, -0.06274844706058502, 0.13298381865024567, -0.2838103473186493, 0.37776532769203186, 0.028535882011055946, -0.25719958543777466, -0.264652818441391, 0.06710699200630188, -0.3375992476940155, 0.05894741415977478, 0.41774845123291016, -0.008500385098159313, -0.08915331959724426, 0.12407170236110687, -0.37265002727508545, -0.17267219722270966, -0.17296664416790009, -0.2005040943622589, 0.3374682366847992, -0.29735267162323, -0.2809807062149048, -0.05598757043480873, -0.4106701612472534, -0.35160839557647705, -0.08015219867229462, -0.14283835887908936, -0.06894565373659134, -0.040893737226724625, -0.19887472689151764, 0.02520846761763096, -0.003764546010643244, -0.1282779425382614, -0.48156115412712097, -0.020422236993908882, -0.3375902473926544, 0.22687436640262604, -0.10417081415653229, -0.0884648859500885, -0.07707472145557404, 0.11289294064044952, 0.10030010342597961, 0.09616420418024063, -0.23983505368232727, -0.04143848642706871, 0.05644366890192032, -0.012440442107617855, -0.06400345265865326, -0.12423321604728699, -0.21572566032409668, -0.019854119047522545, 0.05167786031961441, -0.06642480194568634, -0.1471920907497406, -0.2540428340435028, 0.14976246654987335, 0.13566815853118896, 0.2105996459722519, -0.1662999987602234, 0.14198574423789978, 0.2124963402748108, -0.16555356979370117, -0.10547398030757904, 0.10621877759695053, -0.11893698573112488, -0.0013720799470320344, 0.07992323487997055, -0.14447368681430817, 0.0011025083949789405, -0.2963521480560303, 0.3228391706943512, -0.37076491117477417, 0.025480853393673897, 0.1472872793674469, 0.07440634071826935, 0.05001846328377724, 0.1457974761724472, 0.009494948200881481, -0.05917192995548248, 0.03856461122632027, -0.1864403486251831, 0.2069559395313263, 0.09934056550264359, 0.08204741775989532, -0.1433383971452713, 0.1763923466205597, -0.10072685033082962, 0.18925774097442627, 0.09304414689540863, 0.03510837256908417, -0.02328810654580593, 0.050845034420490265, 0.05028412863612175, -0.03188726678490639, -0.037239063531160355, -0.05468416213989258, -0.07913175970315933, 0.11312585324048996, -0.1254669576883316, -0.07549070566892624, -0.023092098534107208, -0.13387732207775116, 0.07575862109661102, -0.3374568819999695, -0.5349175930023193, -0.6260690093040466, 0.1772463470697403, -0.11368300020694733, 0.5405687689781189, 0.3285689055919647, -0.15687067806720734, -0.30847129225730896, -0.45854252576828003, -0.14640693366527557, 0.07354451715946198, -0.17396892607212067, -0.05078429356217384, 0.11334190517663956, -0.46626874804496765, 0.01985202357172966, -0.0641423761844635, -0.12299560755491257, 0.05789972096681595, -0.11225085705518723, 0.11833850294351578, -0.17111334204673767, -0.5605444312095642, -0.45515671372413635, 0.1333034485578537, -0.14945663511753082, -0.4284586012363434, 0.02320943959057331, -0.14375954866409302, -0.30804020166397095, -0.011939307674765587, 0.9776000380516052, -0.33704739809036255, -0.0836140364408493, -0.3901490867137909, 0.5275315642356873, 0.07091285288333893, 0.004760566167533398, 0.4454544186592102, 0.23737245798110962, -0.1561768501996994, 0.2018878012895584, 0.08094409108161926, 0.5885058045387268, -0.15324459969997406, 0.13172206282615662, -0.24147731065750122, -0.31841668486595154, 0.002663244726136327, 0.07255793362855911, 0.10872241854667664, -0.339434415102005, 0.6097519397735596, 0.23693794012069702, -0.03406708315014839, -0.09207455813884735, -0.08268414437770844, 0.4169248938560486, 0.1249551773071289, 0.07204660773277283, 0.008241718634963036, 0.4261224865913391, -0.1737111210823059, -0.20379382371902466, 0.0440865196287632, 0.360150545835495, 0.38457438349723816, 0.14688925445079803, 0.04484250769019127, 0.21174612641334534, 0.046166159212589264, -0.025190768763422966, -0.028123460710048676, 0.07971468567848206, 0.10839042067527771, -0.3231036365032196, -0.13256560266017914, -0.2109566181898117, -0.03294900804758072, -0.07327597588300705, -0.0722695142030716, -0.05125543102622032, -0.08395995944738388, 0.10478343069553375, 0.04816081002354622, -0.08160287886857986, 0.0386180616915226, 0.003909711726009846, -0.006618588697165251, 0.2985411584377289, -0.19350193440914154, 0.20067156851291656, -0.003619969356805086, -0.011911365203559399, -0.27846649289131165, -0.08801227807998657, -0.017152011394500732, -0.11580312252044678, 0.09141696989536285, 0.07515911012887955, -0.025477247312664986, -0.002065646229311824, -0.009642466902732849, 0.09969411790370941, -0.05111544951796532, -0.17085395753383636, -0.1061771810054779, -0.2500666379928589, -0.2868788242340088, -0.01867467537522316, -0.15700653195381165, 0.1866646558046341, 0.03660287708044052, 0.008541140705347061, 0.10030302405357361, 0.051559269428253174, 0.12930597364902496, -0.15641145408153534, 0.04167046770453453, 0.014639467932283878, 0.07374435663223267, -0.20455729961395264, 0.06794407218694687, -0.024072160944342613, 0.15916694700717926, -0.29137298464775085, -0.19126421213150024, 0.019967075437307358, -0.04859588295221329, -0.1673484444618225, -0.03264724835753441, 0.030331697314977646, 0.05419909954071045, -0.13784582912921906, 0.09580477327108383, -0.0911329910159111, -0.12150571495294571, 0.11577751487493515, 0.09176936000585556, 0.1442210078239441, 0.13494765758514404, 0.051149822771549225, 0.016229435801506042, -0.12230932712554932, -0.24872097373008728, 0.24309155344963074, 0.1155385747551918, -0.09847155958414078, 0.3382817208766937, -0.15787118673324585, -0.13544592261314392, 0.04631242901086807, 0.16446535289287567, 0.03696918115019798, 0.006844732910394669, -0.09531810879707336, -0.24422410130500793, 0.3116394877433777, 0.17625144124031067, 0.2536301612854004, -0.04799313470721245, -0.10572369396686554, 0.08937203884124756, 0.1736132800579071, -0.04582693427801132, -0.2078896015882492, 0.10308891534805298, 0.059237319976091385, 0.07235361635684967, -0.05258028581738472, -0.15517447888851166, 0.06926541030406952, 0.037412919104099274, 0.16655656695365906, -0.03815366327762604, -0.12168450653553009, 0.1883898377418518, -1.4185679901856929e-05, -0.1592332422733307, -0.09978693723678589, -0.02709638699889183, 0.02167246676981449, 0.14755374193191528, 0.07617978006601334, -0.06151173636317253, 0.02146686613559723, -0.03205064684152603, -0.03598742559552193, 0.09821893274784088, -0.11716879159212112, -0.06441009044647217, 0.613849937915802, 0.32387590408325195, 0.19622480869293213, -0.4546334445476532, 0.12115487456321716, -0.06315528601408005, -0.018292713910341263, 0.037058521062135696, 0.09084279090166092, 0.08766112476587296, 0.10846421867609024, -0.02463904395699501, 0.10273388773202896, -0.12877796590328217, 0.14914904534816742, 0.30275440216064453, -0.24353277683258057, 0.005511921364814043, 0.1945146918296814, 0.029475055634975433, -0.04485929757356644, 0.07644470781087875, -0.21393778920173645, 0.23535260558128357, 0.12445943802595139, 0.016396183520555496, -0.2213561236858368, 0.028683334589004517, -0.11551415175199509, 0.07387381792068481, 0.027996905148029327, -0.22616536915302277, -0.4809863567352295, 0.36971795558929443, 0.13319435715675354, 0.073724165558815, -0.29381176829338074, -0.08944278955459595, 0.01064432691782713, -0.2652549743652344, -0.224187433719635, 0.15563084185123444, -0.2605675756931305, -0.16623394191265106, -0.35835596919059753, 0.11016996204853058, -0.09870848804712296, 0.23815597593784332, 0.235499307513237, -0.27074190974235535, -0.0008022729307413101, 0.09881661832332611, 0.2817448377609253, -0.22772450745105743, -0.19300296902656555, -0.002987888175994158, 0.0934399962425232, -0.07638206332921982, -0.0069097112864255905, -0.028015784919261932, -0.06344882398843765, 0.07175164669752121, -0.17238673567771912, 0.3466067314147949, 0.07771438360214233, -0.2019030749797821, -0.25626400113105774, 0.014281424693763256, 0.028241436928510666, 0.34093812108039856, 0.16131673753261566, -0.001978930551558733, -0.21033084392547607, -0.3169388771057129, -0.23073846101760864, -0.09281068295240402, 0.05819426104426384, -0.09657887369394302, 0.11776252090930939, -0.22440075874328613, -0.16400934755802155, -0.37580010294914246, 0.7494475245475769, -0.27140510082244873, 0.05335813760757446, 0.37605875730514526, 0.13858522474765778, -0.2010931372642517, -0.24348421394824982, 0.27316322922706604, 0.09360282123088837, -0.4405886232852936, -0.056210022419691086, -0.35152846574783325, 0.23662345111370087, 0.32745832204818726, 0.09359525889158249, -0.11934869736433029, 0.07948154211044312, -0.325728178024292, 0.01950528286397457, -0.5272822380065918, 0.2288905531167984, 0.1741626262664795, 0.0319272018969059, 0.39938902854919434, 0.03216245025396347, -0.13623428344726562, 0.1028655394911766, -0.2842060625553131, -0.19903624057769775, -0.24627339839935303, 0.01793854869902134, -0.17755836248397827, -0.043937284499406815, 0.19193004071712494, -0.1929241120815277, 0.2781333029270172, -0.05817754194140434, 0.2883788049221039, -0.06216052919626236, 0.35948532819747925, -0.017854737117886543, -0.3486733138561249, -0.17463698983192444, 0.05320780351758003, 0.30972397327423096, -0.0020671652164310217, -0.25803351402282715, 0.04034463316202164, 0.30747345089912415, 0.2364756464958191, 0.16299964487552643, -0.11116380989551544, 0.15161903202533722, 0.07939185947179794, 0.21248085796833038, 0.10224006325006485, 0.0019677667878568172, -0.00011254965647822246, 0.006482986733317375, -0.07074739784002304, -0.036414820700883865, -0.20074759423732758, 0.10517256706953049, 0.06684169918298721, 0.08751355856657028, -0.17038996517658234, -0.17431165277957916, 0.011997463181614876, 0.13171184062957764, 0.20299531519412994, 0.1919560432434082, 0.13149899244308472, -0.029758261516690254, 0.21796700358390808, 0.29815754294395447, -0.1523555964231491, -0.09493587911128998, 0.10545262694358826, 0.009325808845460415, 0.07690127193927765, 0.07597887516021729, -0.03517855331301689, 0.1941574066877365, 0.2891446053981781, 0.04868548735976219, -0.023496536538004875, -0.03809533640742302, -0.014041651040315628, -0.0013252615462988615, 0.15642018616199493, 0.18811631202697754, -0.08195558190345764, 0.18010994791984558, 0.039542198181152344, 0.07906553149223328, 0.019651543349027634, 0.10270652174949646, -0.09662479907274246, -0.2248704880475998, -0.05524885281920433, -0.08702817559242249, 0.21434593200683594, -0.28833019733428955, 0.14810797572135925, 0.04107534512877464, -0.01662229187786579, -0.0932135283946991, -0.023626234382390976, -0.10685114562511444, 0.2512044608592987, 0.40238162875175476, 0.32106348872184753, 0.3869687020778656, 0.33351919054985046, -0.032486289739608765, -0.5960196256637573, -0.6620380878448486, 0.07290251553058624, -0.034794360399246216, 0.3117353022098541, 0.2628539502620697, -0.1143733337521553, 0.046919047832489014, 0.02488953247666359, 0.1062568873167038, -0.04277517646551132, 0.24776726961135864, 0.03823309391736984, -0.06412628293037415, 0.10648384690284729, -0.047999635338783264, -0.27621564269065857, 0.1267564594745636, 0.46405550837516785, -0.20762182772159576, 0.03926406800746918, -0.1850077360868454, 0.03003777749836445, -0.04970468580722809, -0.10404375940561295, 0.37015876173973083, -0.0810600146651268, -0.1513548493385315, 0.043890371918678284, -0.06722167134284973, 0.08195282518863678, -0.2796379029750824, 0.1768033504486084, 0.2662617266178131, -0.3638809621334076, -0.0647420734167099, -0.2380761206150055, -0.06382457166910172, -0.054691750556230545, -0.4620155692100525, -0.002827854361385107, -0.1168283224105835, 0.13404026627540588, 0.19506604969501495, -0.20515871047973633, -0.08182745426893234, 0.21240070462226868, -0.2641252279281616, -0.34890660643577576, 0.24224889278411865, 0.032673560082912445, -0.015732301399111748, -0.06431253254413605, -0.1765882819890976, -0.08893512189388275, -0.1212189570069313, 0.25545811653137207, 0.28689515590667725, 0.09572368115186691, 0.240363210439682, -0.04184295982122421, -0.10984551161527634, -0.015329151414334774, -0.22706104815006256, 0.15648329257965088, 0.12548828125, -0.11018410325050354, -0.18464858829975128, 0.09234469383955002, -0.19485139846801758, -0.08390472829341888, -0.03339206427335739, 0.05802147835493088, -0.010542691685259342, 0.10794829577207565, -0.14383390545845032, 0.04660261794924736, -0.05700237303972244, -0.041192784905433655, -3.615428431658074e-05, 0.03135797381401062, -0.06008554622530937, 0.03986954689025879, -0.24152198433876038, -0.020139066502451897, -0.047329727560281754, -0.21079494059085846, 0.020582912489771843, 0.1301363706588745, 0.18604645133018494, -0.21748597919940948, -0.05733271315693855, -0.02870948612689972, -0.26764997839927673, -0.2928609848022461, 0.2536916732788086, -0.005511668045073748, 0.05816878378391266, 0.2165559083223343, -0.029488803818821907, 0.026979874819517136, 0.2107977271080017, -0.02902434952557087, 0.0752391368150711, -0.09511880576610565, -0.22481462359428406, -0.23414550721645355, -0.22213709354400635, -0.1403224915266037, -0.09435182064771652, -0.0544644296169281, -0.2423780858516693, 0.3006841242313385, 0.21104207634925842, -0.08128969371318817, 0.019682306796312332, 0.3471795618534088, -0.20472893118858337, -0.049433737993240356, -0.016762811690568924, -0.13570721447467804, 0.06761480867862701, 0.0465979278087616, -0.30272233486175537, -0.23501679301261902, -0.1397731751203537, -0.003516711527481675, -0.051051050424575806, 0.09660998731851578, -0.04526568204164505, -0.017165333032608032, -0.07574749737977982, 0.3338005244731903, 0.007894459180533886, 0.04806932806968689, -0.0012710258597508073, 0.15509922802448273, 0.041298843920230865, 0.5086444616317749, 0.12588262557983398, -0.15931619703769684, -0.34388938546180725, 0.14547444880008698, -0.07084556668996811, 0.056793805211782455, 0.018033673986792564, 0.22785206139087677, 0.4643435776233673, 0.2063322216272354, -0.030868928879499435, -0.1518906205892563, 0.09431314468383789, 0.10597512125968933, -0.05857785418629646, -0.009700288064777851, 0.15617859363555908, 0.09200191497802734, -0.19279845058918, -0.12253905832767487, 0.008682758547365665, -0.4294498860836029, -0.35362061858177185, 0.3008852005004883, -0.15140150487422943, -0.30045247077941895, 0.2374098151922226, 0.07695924490690231, 0.5544868111610413, 0.04085381701588631, 0.057037435472011566, 0.10838904976844788, -0.4011078476905823, -0.1436912566423416, -0.26177072525024414, 0.09136074781417847, -0.2004861682653427, 0.3875613510608673, 0.0704493373632431, -0.019401801750063896, 0.24061457812786102, -0.19145658612251282, -0.32332491874694824, -0.33760154247283936, 0.06335007399320602, 0.10771451145410538, 0.0796799510717392, -0.01889464631676674, -0.3213597536087036, 0.0012978743761777878, 0.0627647265791893, -0.041243065148591995, -0.19926241040229797, 0.00908077135682106, -0.16509665548801422, 0.023408979177474976, 0.01726667210459709, -0.07233680784702301, -0.06343488395214081, -0.08092685043811798, 0.14991916716098785, 0.21697357296943665, 0.07675351947546005, -0.1183558776974678, -0.14666621387004852, 0.27878740429878235, 0.02310650795698166, -0.29164552688598633, -0.03017820231616497, -0.17803342640399933, -0.0291151013225317, -0.1392766237258911, 0.23861919343471527, -0.10286315530538559, -0.11038312315940857, 0.13702961802482605, 0.1518796980381012, 0.026415245607495308, 0.021418234333395958, -0.42016783356666565, 0.08329883217811584, -0.18829375505447388, 0.10707505792379379, 0.09264972060918808, -0.016614798456430435, -0.051787663251161575, 0.0363510400056839, 0.12218604981899261, 0.11590902507305145, 0.09251400083303452, 0.2671671211719513, 0.05446654185652733, -0.23714716732501984, 0.08996650576591492, 0.011435911990702152, 0.37076666951179504, -0.23137152194976807, -0.30344951152801514, 0.43070536851882935, -0.0901215597987175, 0.06706490367650986, -0.007559136021882296, 0.08743979781866074, 0.010552050545811653, -0.22666524350643158, -0.1261189877986908, 0.04297412931919098, -0.03178330510854721, -0.0862032026052475, -0.05990685522556305, -0.10421150922775269, -0.13873593509197235, 0.3870313763618469, 0.23168115317821503, 0.50455641746521, -0.061031680554151535, -0.05047651007771492, -0.5303378105163574, 0.07968305051326752, 0.45075175166130066, 0.34763550758361816, 0.015704387798905373, 0.1608259081840515, -0.01277812011539936, 0.062084175646305084, -0.14817284047603607, 0.1497240662574768, 0.2140948325395584, 0.14279253780841827, -0.09334881603717804, 0.05425222963094711, -0.37596395611763, -0.03451758250594139, 0.2087102085351944, -0.2173110842704773, 0.252927303314209, 0.17543300986289978, 0.3190843164920807, -0.17417095601558685, 0.14913243055343628, -0.20821461081504822, -0.24398179352283478, 0.16666562855243683, -0.16284511983394623, -0.5396227240562439, 0.41443490982055664, 0.17843371629714966, 0.10916891694068909, -0.45768699049949646, 0.27788835763931274, -0.006889252457767725, -0.4482858180999756, 0.23268510401248932, -0.008406443521380424, -0.05717726796865463, -0.5312691926956177, -0.46042749285697937, 0.005472656339406967, 0.30510497093200684, -0.15301267802715302, 0.435408353805542, -0.028058208525180817, -0.4887394309043884, -0.45845431089401245, 0.026354283094406128, -0.35600972175598145, -0.3058587908744812, -0.14267447590827942, 0.01540692150592804, 0.06952754408121109, -0.13395832479000092, 0.020323412492871284, -0.26296356320381165, 0.10313843190670013, -0.40111464262008667, 0.3523762822151184, -0.07005121558904648, -0.24473504722118378, -0.13825374841690063, -0.17888794839382172, -0.21099482476711273, 0.10430335253477097, -0.24349750578403473, 0.1356479823589325, -0.04861737787723541, -0.14281116425991058, -0.05290117487311363, -0.08976809680461884, -0.039913468062877655, 0.1579735428094864, 0.12175952643156052, 0.04772846773266792, -0.19419428706169128, -0.22106456756591797, -0.08237472921609879, 0.36662209033966064, -0.07256443798542023, -0.0895908921957016, -0.16786299645900726, -0.21386587619781494, 0.10742582380771637, 0.23591001331806183, -0.07453794777393341, 0.2499866932630539, 0.03819992393255234, 0.02067076973617077, 0.1391073763370514, -0.10473243147134781, 0.1649257242679596, -0.18434356153011322, -0.17001505196094513, -0.016948528587818146, -0.0008965238812379539, -0.14304490387439728, -0.10466992855072021, 0.13332509994506836, -0.1866093873977661, 0.006800907198339701, 0.08763311058282852, -0.14202077686786652, -0.21446353197097778, 0.2200312465429306, -0.02393784001469612, 0.22875314950942993, -0.03622087463736534, 0.14001500606536865, -0.08121391385793686, -0.10780250281095505, 0.017984069883823395, -0.10056553035974503, 0.3216024935245514, 0.1020112857222557, 0.12530507147312164, 0.16586177051067352, -0.274186372756958, 0.17935636639595032, -0.1513707935810089, 0.13752053678035736, 0.12279067933559418, -0.22565194964408875, 0.041850410401821136, 0.20505011081695557, -0.17024852335453033, 0.40687862038612366, 0.00391131266951561, 0.12480424344539642, -0.0513528510928154, 0.041959650814533234, -0.051131200045347214, -0.050909481942653656, -0.11757495254278183, -0.036522429436445236, 0.030027251690626144, -0.1482413113117218, -0.18617358803749084, -0.07934799790382385, 0.09422624856233597, -0.03204512596130371, 0.0023106492590159178, -0.037888552993535995, 0.12405901402235031, 0.020175358280539513, -0.02101469226181507, 0.0061601391062140465, 0.2655676007270813, 0.008363409899175167, 0.15617528557777405, -0.061215128749608994, 0.12423386424779892, -0.2067890763282776, -0.07781777530908585, 0.07799176871776581, 0.02422759123146534, -0.10772126168012619, 0.08994698524475098, 0.06274189800024033, 0.19928047060966492, 0.2051112949848175, -0.0905536413192749, -0.0064930119551718235, -0.08593352138996124, 0.003574517322704196, 0.07037089765071869, 0.08811870962381363, -0.13857269287109375, -0.13392291963100433, 0.14028023183345795, -0.08384974300861359, -0.07781371474266052, 0.2850985825061798, -0.35056403279304504, -0.10351409763097763, 0.07337949424982071, 0.05555759742856026, 0.17275311052799225, 0.04240461438894272, -0.11721735447645187, -0.07450161129236221, 0.12157829105854034, 0.02915428951382637, -0.020608827471733093, -0.1472310721874237, -0.09383916854858398, 0.04152098298072815, 0.12676507234573364, -0.11576096713542938, 0.2905876636505127, -0.21356141567230225, 0.047960177063941956, -0.13843774795532227, -0.03929538279771805, -0.05074988678097725, -0.29656925797462463, -0.06819956749677658, 0.053303759545087814, -0.17030371725559235, 0.39287230372428894, 0.11385361850261688, 0.0879085510969162, -0.33395686745643616, -0.17950627207756042, 0.2438359558582306, 0.09464075416326523, -0.10457773506641388, -0.12299448996782303, -0.08065562695264816, -0.2936342656612396, -0.05991150438785553, 0.11483245342969894, -0.04028737172484398, -0.0657251626253128, 0.10708674788475037, 0.08558228611946106, -0.05786389485001564, 0.0753035843372345, 0.01251746341586113, 0.01642788201570511, -0.4089484214782715, -0.013733948580920696, -0.005322964861989021, -0.15166327357292175, -0.07708851248025894, -0.1557142287492752, 0.07220429182052612, 0.1496656835079193, 0.09418090432882309, 0.23648259043693542, 0.09873301535844803, 0.11918756365776062, -0.06911386549472809, 0.12470897287130356, -0.0848877802491188, 0.24839061498641968, -0.01949927769601345, 0.2384399026632309, -0.12699072062969208, -0.30027011036872864, 0.12903141975402832, 0.04217808321118355, 0.07089483737945557, -0.022734150290489197, -0.125494122505188, -0.023476483300328255, 0.18725906312465668, 0.08186793327331543, 0.2095286250114441, -0.17764316499233246, 0.0878056213259697, 0.009475045837461948, 0.07656543701887131, -0.0003959678579121828, -0.21133366227149963, -0.10319555550813675, -0.3732201159000397, -0.04693203791975975, -0.11693171411752701, 0.34012648463249207, 0.0168458241969347, -0.23326453566551208, -0.011925059370696545, 0.28045108914375305, -0.1224830374121666, 0.32823267579078674, -0.16963979601860046, -0.02994660474359989, -0.11505825072526932, 0.14113445580005646, -0.0011981274001300335, 0.09785839170217514, 0.19268713891506195, 0.01288281287997961, 0.046459443867206573, 0.15492749214172363, 0.14190363883972168, 0.04009333625435829, 0.05115935206413269, -0.032487113028764725, -0.07007802277803421, -0.08239729702472687, 0.034239377826452255, 0.2443476766347885, -0.13379240036010742, -0.024977410212159157, -0.032553691416978836, -0.07764863967895508, 0.1766240894794464, -0.06659573316574097, -0.05951171740889549, -0.1542251706123352, 0.03768989443778992, 0.06496477872133255, 0.21216431260108948, 0.11815410852432251, -0.17920221388339996, 0.1477864384651184, -0.014943215996026993, -0.25364571809768677, 0.02851893939077854, -0.22362954914569855, -0.10911287367343903, 0.05969647318124771, 0.23356951773166656, -0.280882328748703, -0.05005839094519615, -0.042723409831523895, -0.1178026869893074, 0.09785580635070801, 0.27077072858810425, -0.23627127707004547, 0.16608849167823792, 0.3283405900001526, 0.02673194743692875, -0.06401263922452927, -0.01913386583328247, 0.37684115767478943, 0.16312329471111298, -0.07137371599674225, -0.010354443453252316, 0.0694914311170578, 0.28875473141670227, 0.26947885751724243, -0.10798884928226471, -0.08882609754800797, 0.015739914029836655, -0.03157747536897659, 0.1097273901104927, 0.21891315281391144, 0.10151489078998566, 0.2072710394859314, 0.390231728553772, 0.05965367332100868, -0.20209169387817383, 0.026841115206480026, -0.021832043305039406, -0.09266097098588943, -0.04531686007976532, -0.08237739652395248, 0.08444464206695557, 0.010819013230502605, 0.03346998244524002, -0.019204147160053253, -0.10694193094968796, -0.10131287574768066, 0.3630218505859375, 0.056989558041095734, -0.09526906162500381, 0.14944639801979065, -0.051126815378665924, 0.09519623965024948, -0.02799959108233452, -0.06510446965694427, -0.14000193774700165, 0.24170495569705963, 0.07345855236053467, 0.07560607045888901, -0.13236086070537567, 0.39492303133010864, -0.034386035054922104, -0.01211693324148655, 0.23753006756305695, -0.04982640594244003, 0.0780860036611557, 0.2536703944206238, -0.05060514062643051, -0.02231140248477459, 0.045725345611572266, -0.13724616169929504, 0.12320973724126816, -0.018814940005540848, 0.11916980892419815, -0.22142653167247772, 0.045697808265686035, -0.20931027829647064, 0.1301795244216919, -0.10183380544185638, 0.06384361535310745, -0.18985949456691742, 0.046049658209085464, -0.09959589689970016, 0.14206130802631378, -0.2004874348640442, 0.18900153040885925, 0.0721832737326622, -0.06135261058807373, 0.05452374741435051, -0.003977296408265829, 0.09740882366895676, 0.00425904942676425, -0.029729310423135757, 0.025182100012898445, -0.11528787016868591, -0.22264517843723297, -0.1634446233510971, -0.004621161613613367, -0.02004660665988922, -0.41259676218032837, 0.502537190914154, 0.13919366896152496, 0.19633200764656067, 0.11136486381292343, 0.04543193429708481, 0.14224208891391754, -0.21063391864299774, 0.06632383912801743, 0.1559985876083374, 0.07397174090147018, 0.15196800231933594, 0.02102839946746826, -0.030229803174734116, 0.14952345192432404, 0.10226627439260483, 0.0908283069729805, -0.059765588492155075, -0.01724819839000702, 0.013643601909279823, -0.11516979336738586, 0.10362374037504196, -0.11852210760116577, -0.1387753188610077, 0.04312727600336075, -0.05930176004767418, 0.0028169823344796896, 0.3436526656150818, -0.03551080450415611, -0.08360114693641663, 0.1416638344526291, 0.21777327358722687, 0.11258416622877121, -0.13853256404399872, -0.06742042303085327, 0.04825885593891144, -0.05196055397391319, 0.043011464178562164, -0.18010692298412323, 0.009467602707445621, 0.1497795134782791, -0.05978729575872421, -0.1304854452610016, -0.2784547507762909, -0.02418733760714531, -0.24138373136520386, 0.11157573014497757, 0.3369288146495819, -0.09768576920032501, -0.07268048077821732, 0.12138454616069794, -0.08152411878108978, -0.006203795317560434, -0.2754075527191162, -0.45558831095695496, -0.03137349337339401, -0.0017967919120565057, 0.039888959378004074, -0.12840649485588074, 0.236795574426651, 0.024394605308771133, 0.06613961607217789, 0.08469515293836594, -0.07530877739191055, -0.027293706312775612, 0.057117752730846405, -0.11430051922798157, -0.11235475540161133, -0.11473564058542252, 0.18707133829593658, 0.02260332740843296, 0.34493252635002136, 0.22871442139148712, -0.14436964690685272, 0.09107435494661331, 0.3668016791343689, 0.02535358816385269, 0.08728224039077759, 0.19254204630851746, 0.5402790904045105, 0.0014971825294196606, -0.0206800177693367, 0.18925802409648895, -0.2880745530128479, -0.39774298667907715, 0.27081015706062317, 0.04577444866299629, -0.2963435649871826, -0.10115719586610794, 0.3007654845714569, 0.13893446326255798, -0.15379394590854645, -0.27256959676742554, 0.010707289911806583, 0.019480394199490547, -0.08466948568820953, -0.086109459400177, -0.11052419245243073, 0.08602027595043182, 0.1252937614917755, 0.3732023537158966, -0.18543243408203125, -0.2465006411075592, 0.0672878846526146, 0.06499237567186356, 0.34035369753837585, 0.22912274301052094, -0.025259345769882202, 0.0976160541176796, -0.052914075553417206, -0.22322990000247955, -0.011014747433364391, -0.2292172759771347, 0.023466892540454865, -0.046343155205249786, 0.04196787625551224, -0.17320899665355682, -0.40723368525505066, 0.16290807723999023, -0.23276287317276, 0.28825223445892334, 0.17985475063323975, 0.20172956585884094, -0.15406210720539093, 0.2322203665971756, -0.04327331483364105, -0.06004960462450981, -0.0012787851737812161, -0.13881632685661316, 0.13527332246303558, -0.21076427400112152, -0.20104461908340454, 0.20941351354122162, -0.238023579120636, 0.08929434418678284, 0.02618456445634365, -0.18182560801506042, 0.17071260511875153, 0.0076574645936489105, 0.0317414328455925, -0.19592861831188202, 0.2949139177799225, 0.15661399066448212, -0.1338648945093155, -0.08188189566135406, 0.017494458705186844, -0.1354140341281891, -0.04468456655740738, 0.2542811632156372, 0.17616231739521027, 0.2628733217716217, 0.12832392752170563, 0.012206217274069786, -0.11675852537155151, 0.16058072447776794, -0.09929799288511276, 0.18513010442256927, -0.17321887612342834, -0.3403565585613251, 0.02946626953780651, -0.08335398882627487, -0.06901802122592926, -0.11231613904237747, 0.14280568063259125, 0.05707952380180359, -0.28597620129585266, 0.07823361456394196, -0.15854820609092712, -0.05414148047566414, -0.08985672146081924, 0.039208825677633286, 0.08952995389699936, -0.32994991540908813, 0.2403278350830078, 0.21695564687252045, 0.42268961668014526, -0.12212523072957993, 0.0032437313348054886, -0.25391846895217896, 0.04365846514701843, 0.042185649275779724, 0.283052921295166, 0.03822135552763939, 0.2575072646141052, 0.00546241132542491, 0.09871259331703186, -0.30259987711906433, -0.044574204832315445, 0.06727293878793716, 0.0463532954454422, 0.18546435236930847, 0.07321697473526001, 0.0821303129196167, 0.02648889273405075, 0.008827026933431625, -0.1467301994562149, 0.03282134607434273, -0.20014068484306335, 0.09416710585355759, 0.13570864498615265, 0.21113020181655884, -0.07048395276069641, -0.0008486949955113232, 0.01977267861366272, -0.05133083462715149, -0.6035632491111755, 0.1620585173368454, 0.04820920526981354, -0.04075393080711365, -0.3108889162540436, 0.028432559221982956, -0.11512771993875504, -0.15598075091838837, -0.031106306239962578, 0.0793657898902893, 0.04561291262507439, -0.40022343397140503, -0.24999119341373444, 0.14559951424598694, -0.05391380935907364, 0.1947021335363388, 0.30584076046943665, 0.1377803534269333, -0.17296423017978668, 0.156168594956398, 0.20800891518592834, 0.1053127571940422, -0.14947828650474548, -0.08091767877340317, 0.182480126619339, -0.10348714888095856, -0.3695005476474762, 0.04790671542286873, -0.19441603124141693, 0.19351826608181, -0.0889078676700592, -0.04920654371380806, 0.33919692039489746, 0.20021691918373108, 0.03182513639330864, -0.009541191160678864, -0.04761866107583046, -0.40689152479171753, -0.23096951842308044, -0.039875369518995285, -0.19124840199947357, 0.10632864385843277, -0.2567158043384552, 0.27970483899116516, -0.22645707428455353, -0.1978147029876709, -0.06321275234222412, -0.11373195797204971, 0.015162695199251175, -0.4165870249271393, -0.1014549732208252, 0.10235315561294556, 0.015703940764069557, -0.16686224937438965, -0.3141501843929291, -0.03599601984024048, -0.3078947961330414, 0.04714936763048172, 0.042218536138534546, 0.21254508197307587, 0.0061119371093809605, -0.1445620208978653, 0.33648937940597534, 0.18280592560768127, 0.018644653260707855, 0.025627801194787025, -0.15283799171447754, -0.07315225899219513, -0.2072400152683258, 0.2924186587333679, -0.11559220403432846, 0.04247459024190903, 0.17088644206523895, 0.10002922266721725, -0.12756572663784027, -0.20337678492069244, -0.0735529288649559, 0.21487349271774292, -0.10239220410585403, 0.21491317451000214, 0.15352532267570496, 0.2991497218608856, 0.1727459877729416, -0.3937774896621704, -0.26563942432403564, -0.19892561435699463, 0.2424362599849701, -0.05390780046582222, 0.3271965980529785, 0.18807260692119598, -0.03065224550664425, 0.17244026064872742, -0.06336995214223862, 0.13989688456058502, 0.13949234783649445, -0.0608908049762249, 0.4527658224105835, -0.5785505175590515, 0.2654472291469574, 0.19250144064426422, 0.05814160406589508, 0.027863334864377975, -0.15323038399219513, 0.11896194517612457, -0.3123965561389923, -0.2533983290195465, 0.026588797569274902, -0.1525563895702362, -0.18459275364875793, 0.19656811654567719, -0.1500188261270523, -0.054059628397226334, 0.3076153099536896, 0.12965379655361176, -0.12151240557432175, 0.1418413519859314, -0.2063177227973938, 0.11977799981832504, 0.1939852237701416, -0.058603063225746155, -0.3226109445095062, 0.14304068684577942, -0.05991561338305473, -0.19678562879562378, 0.36680868268013, 0.027211476117372513, -0.04910397157073021, 0.09287235885858536, -0.08959706872701645, -0.11025784909725189, 0.23559129238128662, -0.05647401511669159, -0.34088563919067383, -0.08102975785732269, 0.10508700460195541, -0.3860078752040863, -0.24500738084316254, -0.3124607503414154, -0.1597038060426712, -0.1160578802227974, -0.38426974415779114, 0.35471436381340027, 0.0005481604021042585, 0.08150872588157654, 0.26782363653182983, 0.3460487425327301, 0.10705529153347015, 0.19483168423175812, 0.11896497011184692, -0.05596720799803734, -0.018634691834449768, 0.042735982686281204, 0.12231985479593277, 0.24572570621967316, 7.385384378721938e-05, -0.022578267380595207, 0.07271051406860352, -0.07434037327766418, -0.0034544048830866814, -0.04646403715014458, -0.12692639231681824, 0.06379509717226028, 0.17281091213226318, 0.1835649609565735, -0.16664345562458038, -0.22133614122867584, -0.0027986285276710987, -0.0762803852558136, -0.02195032872259617, 0.16273176670074463, 0.05528988316655159, -0.18628795444965363, 0.1319686472415924, -0.0801277682185173, 0.26800107955932617, 0.047912631183862686, 0.0912613570690155, -0.20646971464157104, -0.02504647895693779, 0.08403418958187103, 0.00032749466481618583, 0.07832007855176926, 0.09317011386156082, 0.16922610998153687, 0.014586645178496838, 0.10202933847904205, -0.03367204964160919, 0.08958525210618973, -0.20079506933689117, 0.02270578406751156, 0.2896968126296997, 0.15463045239448547, 0.15190264582633972, 0.2504566013813019, -0.06319931894540787, 0.33449605107307434, -0.248081237077713, -0.18265898525714874, 0.05424197018146515, 0.11074542254209518, -0.020539546385407448, 0.13129059970378876, 0.026638101786375046, 0.11939909309148788, -0.12079444527626038, 0.10028930008411407, 0.12681013345718384, -0.26818710565567017, -0.10598055273294449, -0.07999192178249359, 0.035248395055532455, -0.005787565838545561, 0.01246173121035099, -0.117185078561306, 0.2677300274372101, -0.07568416744470596, 0.02453247644007206, -0.12094583362340927, -0.030934182927012444, 0.02115383930504322, -0.11006692796945572, 0.3864815831184387, -0.0021398949902504683, 0.10816647857427597, 0.03497804328799248, -0.45497792959213257, -0.23846104741096497, 0.3414004445075989, -0.09236188977956772, 0.2000071257352829, -0.012473570182919502, -0.056721482425928116, 0.008288633078336716, -0.0327787920832634, -0.4520728886127472, -0.017217116430401802, -0.16501004993915558, 0.06960780173540115, 0.3091520369052887, 0.09469037503004074, 0.18091924488544464, 0.2083350121974945, -0.1897355616092682, 0.12849295139312744, -0.13840779662132263, 0.07375137507915497, -0.0495840422809124, 0.01954743266105652, 0.019231559708714485, 0.10577645897865295, 0.37068188190460205, -0.1930348128080368, 0.05382820591330528, -0.15747816860675812, -0.09364378452301025, 0.21591933071613312, 0.174713134765625, -0.10914308577775955, 0.09501487016677856, 0.013615595176815987, 0.209695503115654, 0.13688811659812927, -0.023135976865887642, -0.20704416930675507, -0.19041211903095245, 0.1660924255847931, -0.1444745808839798, -0.081990547478199, 0.211189404129982, -0.03317606821656227, 0.23155102133750916, -0.09881440550088882, 0.016633639112114906, 0.5773584842681885, 0.18401198089122772, -0.14228756725788116, -0.1955765187740326, 0.015074462629854679, -0.07561556249856949, 0.08016874641180038, 0.33587589859962463, 0.08174687623977661, 0.3131077289581299, -0.02931906282901764, -0.08313930779695511, -0.0018232568399980664, -0.01821589469909668, -0.038378987461328506, 0.09638696163892746, -0.31818926334381104, 0.04667044058442116, -0.1171351745724678, 0.014763991348445415, 0.19541232287883759, -0.05588333308696747, 0.13345350325107574, 0.0017431301530450583, -0.1300887018442154, 0.09584373235702515, -0.09379497170448303, 0.03765132278203964, 0.23716461658477783, -0.09992238134145737, -0.31599411368370056, -0.1212426945567131, 0.15107963979244232, -0.09702558070421219, 0.06039629131555557, -0.03383848816156387, 0.004782814998179674, 0.30465856194496155, 0.025666700676083565, -0.23029588162899017, 0.1610032171010971, 0.332379549741745, -0.14509695768356323, 0.029415195807814598, 0.2071230113506317, -0.05778089538216591, 0.12887345254421234, 0.1961980164051056, -0.1231861561536789, 0.2069351226091385, 0.07572945952415466, 0.262523889541626, -0.017361639067530632, 0.22709216177463531, 0.12274505198001862, -0.3107522130012512, -0.11596466600894928, 0.05270785465836525, 0.20355775952339172, 0.05451616272330284, 0.2632443308830261, 0.19126680493354797, 0.11145612597465515, 0.057865314185619354, -0.008177658542990685, 0.11986977607011795, 0.23167140781879425, 0.046729203313589096, 0.21992604434490204, 0.051678165793418884, 0.1543978899717331, -0.06203233450651169, 0.09171290695667267, -0.04259587079286575, 0.09871721267700195, -0.07052744179964066, 0.22243887186050415, 0.011610366404056549, -0.01801982894539833, 0.3053387999534607, 0.3593338429927826, -0.06132768467068672, 0.21648365259170532, -0.07903920859098434, 0.07767648994922638, 0.3035188913345337, 0.33010926842689514, 0.197614848613739, 0.296418160200119, -0.16499556601047516, 0.1778976023197174, 0.032946258783340454, 0.04571142792701721, -0.030840246006846428, -0.041613735258579254, -0.02107318677008152, -0.1056412011384964, -0.2883102297782898, -0.11195582151412964, 0.16356921195983887, -0.011488847434520721, 0.26334312558174133, -0.09616260230541229, -0.09891321510076523, 0.05742676556110382, -0.1086818128824234, -0.04992569237947464, 0.33969923853874207, -0.09144873172044754, -0.4945864975452423, -0.0848531648516655, -0.20016244053840637, -0.1366359442472458, -0.3292640745639801, -0.016799524426460266, 0.04283813387155533, 0.009408882819116116, -0.11278830468654633, 0.026620490476489067, -0.12142244726419449, -0.03368816897273064, 0.12063706666231155, -0.10431331396102905, -0.32990193367004395, 0.36683812737464905, 0.15825247764587402, 0.17678971588611603, -0.28856953978538513, -0.23302219808101654, -0.07870092988014221, 0.10920580476522446, -0.32701370120048523, -0.1442488729953766, -0.3076670169830322, -0.10277457535266876, 0.030121998861432076, 0.11173629760742188, -0.06468765437602997, -0.20518219470977783, 0.14431169629096985, -0.04057091847062111, -0.02009527198970318, -0.21170637011528015, -0.11577565222978592, 0.08553452789783478, -0.011464574374258518, -0.27363237738609314, 0.23197415471076965, 0.26382389664649963, 0.10681245476007462, 0.20483334362506866, -0.037867818027734756, 0.21052831411361694, 0.07166596502065659, 0.26108503341674805, -0.03629029914736748, -0.06139890104532242, -0.02281949110329151, 0.2066992223262787, 0.05652972310781479, 0.0192683357745409, -0.09505481272935867, 0.06526344269514084, 0.015468321740627289, -0.03134731948375702, -0.07189320027828217, 0.036381062120199203, 0.3259163796901703, 0.10529094189405441, -0.008244053460657597, -0.07788234949111938, 0.10778284817934036, 0.47871044278144836, 0.02878100611269474, -0.45052680373191833, -0.139098659157753, -0.0006218610215000808, 0.013734234496951103, 0.04991187900304794, -0.003192686242982745, -0.08759895712137222, 0.04630396515130997, 0.349133163690567, -0.06924271583557129, 0.012206117622554302, -0.03867742791771889, -0.18953147530555725, 0.24314886331558228, 0.1355842798948288, -0.4601396322250366, -0.18257685005664825, 0.1431339681148529, -0.14130745828151703, -0.16090743243694305, -0.08865571767091751, 0.13661450147628784, 0.396811842918396, 0.004630458075553179, -0.1340397298336029, -0.05138705298304558, 0.02569795586168766, -0.12544886767864227, -0.2006538063287735, 0.17711859941482544, -0.10750917345285416, -0.01730976440012455, 0.11766362935304642, 0.23750701546669006, 0.021449239924550056, 0.1334858238697052, -0.21364150941371918, -0.08763505518436432, -0.35577109456062317, -0.33458054065704346, -0.1655452996492386, 0.35174426436424255, 0.18348191678524017, 0.012478746473789215, 0.16134241223335266, 0.2475607693195343, -0.3261505961418152, 0.21663884818553925, 0.2047128528356552, -0.26462629437446594, 0.15454044938087463, 0.23455625772476196, 0.17729583382606506, -0.0015719883376732469, 0.21667753159999847, -0.09383503347635269, 0.3187389671802521, 0.2791765034198761, 0.051535941660404205, 0.02674471214413643, 0.025406671687960625, -0.09187208861112595, -0.013352627865970135, 0.08131735771894455, -0.10486987233161926, -0.403520405292511, 0.05111471936106682, 0.03140490502119064, 0.13646197319030762, -0.17506691813468933, -0.301211953163147, 0.10786221921443939, 0.1869504302740097, -0.04461991414427757, 0.01380027923732996, -0.11458185315132141, -0.3470327854156494, -0.3081989288330078, 0.05387445166707039, -0.13439036905765533, 0.1201866865158081, 0.034628164023160934, -0.4015592336654663, -0.11902258545160294, -0.014693045057356358, -0.13918523490428925, -0.11619240790605545, -0.06720844656229019, 0.24541103839874268, 0.02752087451517582, -0.010977402329444885, -0.16893762350082397, -0.12886090576648712, -0.18334679305553436, 0.17918293178081512, -0.040180549025535583, -0.10480757057666779, 0.10014328360557556, 0.11982299387454987, -0.018956419080495834, -0.10883625596761703, 0.040664661675691605, -0.03531202673912048, 0.09006419777870178, -0.04973768815398216, 0.027576973661780357, -0.06515917927026749, -0.048256538808345795, 0.09324388206005096, -0.06717552989721298, 0.2655496895313263, -0.10893495380878448, 0.1810959279537201, 0.24732841551303864, -0.14915286004543304, -0.18559497594833374, -0.16235840320587158, -0.19104716181755066, -0.012500482611358166, 0.0839477926492691, 0.07541473954916, 0.12816014885902405, -0.07424986362457275, 0.17198728024959564, -0.08990190178155899, -0.053426336497068405, 0.1386992633342743, -0.07769482582807541, 0.20203585922718048, -0.21352118253707886, 0.22340992093086243, 0.2920045256614685, -7.786509377183393e-05, -0.16732972860336304, 0.21033595502376556, 0.1858590692281723, 0.23523704707622528, -0.1783134788274765, 0.09811440855264664, -0.10465161502361298, 0.0759587362408638, -0.016650348901748657, 0.03459853306412697, 0.18318580090999603, -0.019918348640203476, 0.02035617269575596, -0.0943298414349556, -0.1941978931427002, 0.14258533716201782, 0.19002316892147064, -0.09109900891780853, -0.21456676721572876, -0.18430034816265106, 0.0792412981390953, -0.0019780248403549194, -0.11849722266197205, -0.09830092638731003, -0.19489112496376038, -0.07034526020288467, -0.03704378381371498, -0.010881081223487854, 0.27853164076805115, -0.1006784737110138, -0.14506202936172485, 0.10342510789632797, 0.013298111967742443, -0.17363835871219635, -0.05570637434720993, 0.0564577542245388, -0.32133573293685913, 0.03410305082798004, -0.06280023604631424, -0.16216154396533966, 0.34881749749183655, 0.10374303162097931, -0.01897546462714672, 0.06650760024785995, -0.25599703192710876, -0.03773201256990433, -0.13290463387966156, 0.20766396820545197, 0.028056716546416283, -0.08688735961914062, -0.17218436300754547, -0.05606672167778015, 0.07095696032047272, 0.16566619277000427, 0.07323848456144333, -0.16013142466545105, 0.14370125532150269, -0.029343247413635254, 0.23718951642513275, -0.04762185737490654, -0.2878820300102234, -0.06527354568243027, 0.15304560959339142, 0.04277881607413292, -0.11856243014335632, 0.04256589710712433, 0.09621480852365494, 0.014675376005470753, 0.1374240666627884, 0.28380292654037476, 0.1876968890428543, -0.028352370485663414, -0.20975616574287415, 0.48653444647789, -0.016102293506264687, 0.20010018348693848, -0.05069810152053833, 0.006947860587388277, 0.15607617795467377, -0.3045685291290283, 0.034156594425439835, -0.11163756251335144, 0.170210063457489, 0.1676626056432724, 0.1775529980659485, -0.24538888037204742, 0.07382166385650635, 0.03868889436125755, -0.06379810720682144, -0.04396642744541168, 0.3062794804573059, -0.02595784328877926, -0.3316805958747864, 0.15001817047595978, 0.18930144608020782, 0.26608291268348694, 0.33162739872932434, 0.18218126893043518, -0.13460201025009155, 0.3182521462440491, 0.17077583074569702, -0.1150316670536995, 0.19395142793655396, 0.22977513074874878, -0.0730002224445343, -0.20416945219039917, 0.07551830261945724, -0.10770823806524277, 0.08787789940834045, 0.09506949037313461, 0.04387979954481125, 0.3307958245277405, -0.02361896261572838, 0.06025119125843048, 0.06791211664676666, -0.35285842418670654, 0.20223577320575714, 0.09443812817335129, -0.3373534083366394, 0.0047597456723451614, -0.040898505598306656, 0.230556458234787, 0.18015260994434357, -0.05988343432545662, 0.03197281062602997, -0.0030385837890207767, -0.2782527208328247, -0.03482627123594284, 0.14356838166713715, 0.14361512660980225, -0.33642762899398804, -0.1888277679681778, -0.17304125428199768, -0.0514431856572628, -0.08599754422903061, -0.20041415095329285, 0.1788986176252365, -0.12303870916366577, -0.06815512478351593, 0.08937607705593109, -0.02285240776836872, -0.13572858273983002, 0.12470600008964539, -0.07537008076906204, 0.2742099165916443, -0.08918308466672897, -0.0787685364484787, -0.54488605260849, 0.347146213054657, -0.044043876230716705, 0.29623937606811523, 0.08154653012752533, 0.16505677998065948, 0.15996000170707703, 0.20256072282791138, -0.11768980324268341, 0.21459324657917023, -0.22457340359687805, -0.020061178132891655, 0.11806195229291916, 0.3039790093898773, 0.20081153512001038, -0.16645610332489014, 0.1038239449262619, -0.2285674810409546, 0.043196529150009155, 0.000587594520766288, 0.07405099272727966, 0.2182563990354538, 0.0004892988945357502, 0.00015525981143582612, -0.22343622148036957, -0.21387052536010742, -0.21470125019550323, 0.2420932501554489, 0.0271109901368618, -0.01186862587928772, 0.13781434297561646, -0.10630794614553452, 0.12963737547397614, 0.07814662903547287, 0.10564365237951279, 0.0777374878525734, 0.044651154428720474, 0.017472829669713974, 0.09852258116006851, 0.06969015300273895, 0.14858105778694153, -0.3063581585884094, -0.2462640404701233, 0.06556234508752823, 0.01205904595553875, 0.2091447412967682, -0.12472676485776901, 0.05454714968800545, -0.1280173510313034, -0.2910214364528656, 0.21643702685832977, -0.1583677977323532, -0.13778957724571228, -0.13408686220645905, 0.21822287142276764, -0.12367767840623856, 0.5469847321510315, -0.21090497076511383, 0.25771093368530273, -0.05906716734170914, 0.0213774461299181, 0.060124922543764114, -0.15161815285682678, -0.062329091131687164, 0.08572980016469955, -0.044483691453933716, 0.339799165725708, 0.18819929659366608, 0.22873397171497345, 0.05700164660811424, 0.14693331718444824, -0.15568561851978302, -0.14220736920833588, 0.01686118356883526, -0.19769203662872314, 0.0698089599609375, -0.16601838171482086, 0.17566870152950287, 0.04547031968832016, 0.07324259728193283, -0.12619289755821228, 0.07255985587835312, 0.031089583411812782, 0.04131888970732689, 0.0184602253139019, -0.025081811472773552, 0.20854471623897552, 0.24383623898029327, 0.03525838628411293, 0.09458865225315094, 0.20229271054267883, -0.15708476305007935, 0.013830608688294888, -0.10277800261974335, 0.1872781664133072, 0.1020820364356041, 0.16104477643966675, -0.2577889859676361, 0.13385578989982605, -0.037912700325250626, -0.04832933098077774, 0.16373887658119202, 0.019653547555208206, 0.18916849792003632, -0.19983574748039246, -0.0721714049577713, -0.1253480166196823, -0.21728290617465973, -0.14670594036579132, 0.023019803687930107, -0.020709125325083733, 0.02789902500808239, -0.08830063045024872, 0.016452929005026817, -0.1307186484336853, 0.07714088261127472, -0.09260247647762299, 0.2274533212184906, -0.252373605966568, 0.10088720917701721, 0.04012429714202881, -0.053189001977443695, 0.004397350829094648, -0.008966303430497646, 0.09175322949886322, -0.10972704738378525, -0.23671317100524902, -0.13012345135211945, 0.07336273789405823, 0.09624305367469788, 0.23343005776405334, -0.14885535836219788, 0.11502853035926819, 0.042985785752534866, -0.02442820742726326, 0.045272208750247955, -0.06607866287231445, 0.06508151441812515, -0.06665637344121933, 0.07903346419334412, 0.6083664894104004, -0.01787581481039524, -0.2268560826778412, 0.11511921882629395, 0.18760326504707336, -0.13303731381893158, 0.262825071811676, -0.12347643822431564, 0.06430899351835251, 0.10407374054193497, -0.16918788850307465, 0.03168202564120293, -0.006736901588737965, 0.22533267736434937, 0.09697676450014114, 0.012366853654384613, 0.09783187508583069, 0.09167548269033432, 0.12147216498851776, 0.0747874453663826, -0.30841967463493347, 0.031102193519473076, -0.13679267466068268, -0.1392088532447815, 0.15384070575237274, 0.061135247349739075, -0.23230385780334473, -0.19536523520946503, 0.19699347019195557, -0.05772930383682251, -0.07200475037097931, -0.08052962273359299, -0.33060601353645325, 0.061929263174533844, -0.03728894516825676, -0.11775708943605423, -0.11717904359102249, 0.22162987291812897, 0.07633019238710403, -0.04274798184633255, 0.14145077764987946, 0.2985342741012573, -0.5064011216163635, -0.001683288486674428, 0.19154606759548187, -0.03997024893760681, 0.5015711784362793, -0.35941648483276367, -0.11285077780485153, 0.15394455194473267, 0.13611242175102234, -0.2673873007297516, -0.025046225637197495, 0.14187471568584442, -0.25586023926734924, -0.19309429824352264, -0.006502494681626558, 0.03278728574514389, -0.1715901643037796, -0.11655072867870331, 0.009740453213453293, 0.1794285923242569, 0.1750158667564392, 0.048950545489788055, -0.07104429602622986, -0.32828450202941895, -0.5067105889320374, 0.1491144448518753, -0.1821189671754837, -0.19210509955883026, 0.02835489809513092, -0.09273488074541092, -0.17316581308841705, -0.03959907591342926, 0.36898836493492126, -0.12890557944774628, 0.2838442325592041, 0.04571174830198288, -0.03427787870168686, 0.07305119186639786, -0.07179255038499832, 0.15267716348171234, -0.12878689169883728, 0.03700372576713562, -0.42334142327308655, 0.42746925354003906, 0.1258404403924942, 0.004370580893009901, 0.3056562542915344, 0.00106909591704607, -0.38893362879753113, 0.32856398820877075, -0.04152103513479233, -0.29386553168296814, -0.12793013453483582, 0.03998952358961105, 0.34010428190231323, -0.19788813591003418, 0.21661874651908875, -0.4218166470527649, -0.2582833170890808, 0.2160964459180832, 0.28833508491516113, 0.12094729393720627, -0.1946582794189453, 0.12654756009578705, -0.19650784134864807, 0.3452084958553314, 0.26474541425704956, 0.3447575867176056, -0.13293902575969696, -0.3401672840118408, -0.3765087127685547, 0.02744342014193535, 0.14992272853851318, -0.17964300513267517, -0.147218719124794, -0.004662406165152788, 0.34662583470344543, -0.1917092502117157, -0.04962562024593353, -0.009123633615672588, 0.009472498670220375, -0.418382853269577, 0.4098316729068756, 0.25697240233421326, -0.024383045732975006, -0.003760946448892355, 0.012028045952320099, -0.005044247955083847, 0.1309555321931839, -0.13567326962947845, -0.029342828318476677, -0.02168094553053379, 0.04212099313735962, -0.14262047410011292, 0.19999130070209503, 0.22474300861358643, -0.12760119140148163, -0.2005894035100937, 0.2507571876049042, -0.28211408853530884, -0.33886954188346863, -0.006746497470885515, 0.04949982464313507, 0.030286027118563652, 0.213089257478714, -0.019282039254903793, -0.1315494030714035, -0.026007911190390587, 0.15986263751983643, -0.12087000161409378, -0.2067921757698059, -0.09235557168722153, 0.1203763410449028, -0.0943169817328453, 0.06709933280944824, 0.18359173834323883, -0.15794333815574646, 0.09872245788574219, -0.08274094015359879, 0.10637836158275604, -0.163933664560318, -0.13423588871955872, 0.2003513127565384, 0.05854028835892677, 0.28945192694664, -0.01399611309170723, -0.04896228015422821, -0.02715153805911541, 0.16237720847129822, 0.2290254384279251, 0.05284556373953819, 0.13471131026744843, 0.07273562252521515, -0.06801830232143402, -0.27400994300842285, -0.022323252633213997, 0.27751219272613525, 0.03182918578386307, -0.080870620906353, -0.0439135804772377, -0.15179963409900665, -0.11885683983564377, 0.16728249192237854, 0.18391577899456024, 0.06617983430624008, -0.1159873902797699, -0.04040541872382164, 0.0210051778703928, 0.012191826477646828, -0.13496696949005127, -0.1557876169681549, -0.13493536412715912, -0.05071168765425682, 0.17217567563056946, -0.10157174617052078, -0.19770492613315582, 0.24584701657295227, 0.0024581949692219496, -0.03576543927192688, 0.061614107340574265, 0.17066752910614014, -0.28798913955688477, 0.16662129759788513, 0.04971987381577492, -0.15573611855506897, 0.06907030940055847, 0.2511536777019501, 0.2609524726867676, -0.10415007174015045, -0.03229203075170517, -0.06278201937675476, -0.12423628568649292, -0.014616983942687511, 0.09672219306230545, -0.06838951259851456, 0.31616464257240295, 0.08077099174261093, -0.060143254697322845, -0.05408632010221481, 0.06866326928138733, -0.13299347460269928, 0.1012658104300499, 0.17465150356292725, 0.05883078649640083, -0.12176330387592316, -0.28851082921028137, 0.14553874731063843, 0.13326780498027802, -0.17261268198490143, 0.15902675688266754, 0.1983543485403061, 0.19126489758491516, -0.04700413718819618, 0.27863216400146484, -0.2381596863269806, -0.04172486811876297, 0.3486552834510803, 0.014729544520378113, 0.17039872705936432, -0.26942187547683716, 0.0940689817070961, -0.027669256553053856, 0.12218976765871048, -0.03665401041507721, -0.007422174327075481, -0.10520149767398834, 0.06461577862501144, -0.08081671595573425, -0.11853206902742386, 0.0914510115981102, -0.07094819843769073, -0.1760741025209427, 0.06101614609360695, -0.1671932190656662, 0.33057621121406555, 0.12089716643095016, 0.12532679736614227, -0.028988424688577652, -0.028165258467197418, 0.007357680704444647, 0.1530306488275528, 0.2547287940979004, 0.043795689940452576, -0.10274875164031982, 0.0513797365128994, 0.15601906180381775, -0.28119876980781555, 0.025141095742583275, 0.03456272929906845, 0.04296734929084778, -0.02866261638700962, -0.14815086126327515, -0.021735982969403267, 0.20715774595737457, 0.09251456707715988, 0.07839898765087128, 0.054586440324783325, -0.0945398211479187, -0.4891953766345978, -0.14219751954078674, 0.1406012922525406, -0.09640366584062576, 0.1781582087278366, 0.08026549965143204, -0.08557144552469254, 0.27781790494918823, 0.061639826744794846, 0.1891898214817047, 0.18488305807113647, -0.0743878111243248, 0.0011653834953904152, -0.040752802044153214, 0.039117857813835144, -0.1613801121711731, -0.018299564719200134, -0.008212476968765259, 0.02484949119389057, 0.22692614793777466, 0.19078020751476288, -0.16775858402252197, 0.4310551881790161, -0.18224260210990906, 0.1339360773563385, -0.08394443988800049, 0.07762461155653, -0.11985944956541061, 0.08117854595184326, 0.33956432342529297, -0.09999427944421768, 0.26594871282577515, -0.009981744922697544, 0.05174221470952034, 0.026333510875701904, 0.2678070366382599, 0.030734481289982796, -0.12162597477436066, -0.1595183163881302, 0.011066366918385029, 0.20418886840343475, 0.07995852082967758, 0.5567204356193542, 0.3305055499076843, -0.011989797465503216, -0.09297870844602585, -0.09129460155963898, -0.021648505702614784, -0.2057710587978363, -0.2419539839029312, -0.02969176694750786, 0.02773415856063366, 0.0015160749899223447, -0.0922958105802536, 0.15020190179347992, 0.11468188464641571, 0.48225101828575134, -0.08106479793787003, -0.031080057844519615, -0.02275427244603634, -0.043772485107183456, 0.2422008216381073, -0.3205038011074066, -0.05474323779344559, -0.3448639512062073, -0.02426130510866642, 0.13020463287830353, -0.3481968343257904, 0.11151903867721558, 0.33290398120880127, -0.005070710089057684, -0.3467683494091034, -0.13957743346691132, 0.18435202538967133, 0.01765448972582817, 0.12933005392551422, 0.019549699500203133, -0.3473057150840759, -0.4355715215206146, 0.020150309428572655, 0.07987917959690094, 0.2566344141960144, 0.33295202255249023, -0.13745912909507751, 0.18268634378910065, -0.013495460152626038, -0.10140997916460037, 0.1762487292289734, -0.021105272695422173, 0.24628067016601562, -0.037739500403404236, -0.06445618718862534, -0.31998783349990845, 0.2023749202489853, -0.46028000116348267, 0.036992691457271576, 0.007949351333081722, 0.32182231545448303, -0.26249751448631287, 0.13317912817001343, -0.03657597303390503, -0.06279415637254715, -0.22237122058868408, -0.3607901632785797, -0.018110400065779686, 0.005975870415568352, 0.1572214812040329, -0.06426936388015747, -0.011385630816221237, 0.19998687505722046, -0.13895991444587708, -0.08533042669296265, 0.329863578081131, 0.027567120268940926, 0.01715998351573944, 0.05088989436626434, 0.13294938206672668, -0.12230557948350906, -0.12095256894826889, 0.21453331410884857, 0.0556001290678978, -0.0355098620057106, 0.014157998375594616, -0.018079880625009537, -0.0293766837567091, -0.3654884099960327, 0.1283721923828125, 0.22702656686306, -0.0328926146030426, -0.002354077994823456, 0.1578415185213089, -0.012167832814157009, -0.009579858742654324, 0.037736717611551285, -0.1917954683303833, -0.2571358382701874, -0.03543515503406525, 0.1188141256570816, -0.2245543897151947, -0.052822861820459366, 0.082455113530159, 0.1518714278936386, 0.17626634240150452, -0.3642629086971283, -0.13704507052898407, 0.07003222405910492, 0.07766743004322052, -0.24013103544712067, -0.20696108043193817, -0.1065109595656395, -0.046014152467250824, 0.024592740461230278, -0.09915367513895035, -0.2540037930011749, -0.2752155065536499, 0.17718419432640076, 0.09631577879190445, 0.08553901314735413, 0.01696506328880787, -0.33641716837882996, 0.0708739385008812, 0.04273325204849243, 0.30398309230804443, 0.2712966501712799, 0.05868340656161308, -0.40591317415237427, -0.22258292138576508, -0.3418918251991272, 0.083369180560112, -0.2761659026145935, 0.6712285280227661, 0.39869311451911926, -0.1871856302022934, -0.33789971470832825, -0.1729176938533783, -0.27812460064888, 0.3423975110054016, -0.026285871863365173, -0.11946151405572891, -0.035258762538433075, -0.27997103333473206, 0.1948617547750473, 0.043119415640830994, -0.08326033502817154, 0.04418463632464409, -0.20441283285617828, -0.0953911691904068, -0.07705283164978027, -0.6367297768592834, 0.0569642074406147, -0.021215025335550308, 0.21949242055416107, 0.07445620000362396, 0.240417018532753, 0.16447149217128754, -0.03272417560219765, 0.23384390771389008, 0.8399562835693359, -0.05498754233121872, -0.14245635271072388, -0.262416273355484, 0.25745293498039246, -0.20921409130096436, -0.12056002020835876, 0.30084681510925293, 0.04777568206191063, -0.07658366113901138, 0.06562963873147964, 0.16382519900798798, 0.3940238654613495, -0.12227816134691238, -0.10902920365333557, 0.00849891360849142, -0.13321849703788757, -0.0960402861237526, 0.017809536308050156, -0.21292972564697266, 0.09456756711006165, 0.39883384108543396, -0.024319924414157867, -0.35090699791908264, 0.37669867277145386, -0.39050644636154175, -0.06610049307346344, -0.19637024402618408, 0.6706604361534119, -0.40764734148979187, 0.0615580789744854, 0.018862105906009674, 0.028295407071709633, 0.013961149379611015, 0.07152826339006424, 0.05880257487297058, -0.005364857614040375, 0.04922179505228996, 0.04129982367157936, -0.05504656210541725, 0.10642637312412262, -0.17602387070655823, -0.14813017845153809, 0.05036367475986481, 0.02790405973792076, 0.0022219601087272167, -0.006877729203552008, 0.2885172963142395, -0.15608865022659302, 0.01859992742538452, -0.11037840694189072, -0.1290394365787506, 0.007203448098152876, 0.10661127418279648, 0.14989720284938812, -0.32900145649909973, 0.25118106603622437, 0.04602229595184326, 0.04394913837313652, -0.10097451508045197, 0.27222740650177, 0.10240404307842255, 0.05710945278406143, 0.017864203080534935, -0.05257456749677658, 0.14554063975811005, -0.2274317592382431, 0.011107825674116611, 0.1934843808412552, -0.24076016247272491, -0.01867065019905567, 0.3499346077442169, -0.028725512325763702, 0.08175339549779892, -0.009208614006638527, -0.0024274028837680817, 0.2813090682029724, -0.07297349721193314, -0.14832697808742523, 0.04951510205864906, -0.15403549373149872, -0.06790419667959213, -0.03601257503032684, 0.1548677235841751, 0.09710693359375, 0.2535131573677063, -0.24058717489242554, -0.04977795481681824, 0.03418716788291931, 0.07111212611198425, -0.20799100399017334, -0.3887013792991638, 0.040143925696611404, 0.19431771337985992, 0.07528413832187653, -0.12763796746730804, 0.09722889214754105, 0.40085288882255554, 0.023874105885624886, -0.20872707664966583, 0.16313746571540833, -0.2628649175167084, 0.07725828140974045, 0.269410103559494, 0.30426138639450073, 0.10032471269369125, 0.3928828835487366, 0.27632376551628113, 0.5132591724395752, 0.048405781388282776, 0.13724330067634583, 0.2542617917060852, -0.24035710096359253, 0.09646733850240707, -0.014053632505238056, 0.14077304303646088, 0.0026342140045017004, 0.3675938546657562, 0.04542847350239754, 0.21139509975910187, 0.25410935282707214, 0.19313082098960876, 0.03840272128582001, 0.0452539436519146, -0.20392748713493347, 0.10768963396549225, -0.07260769605636597, -0.1672346144914627, -0.17974364757537842, 0.09788569062948227, 0.17103461921215057, 0.05752271041274071, -0.23445291817188263, 0.2535540461540222, 0.1252986043691635, 0.1651642620563507, -0.20632225275039673, -0.095470130443573, -0.03947678953409195, -0.2388344705104828, -0.19585460424423218, -0.03469184413552284, -0.11753489077091217, 0.05350266769528389, -0.118205226957798, -0.28130948543548584, -0.09265492111444473, 0.07921630889177322, 0.3338286876678467, -0.11268412321805954, -0.3457975685596466, -0.14207807183265686, 0.19575034081935883, -0.0809316411614418, -0.17611908912658691, 0.10267870128154755, -0.1651705503463745, 0.12664127349853516, -0.04201129078865051, 0.10901875048875809, -0.0713413804769516, -0.005715818144381046, -0.11402443051338196, -0.06982645392417908, -0.34930628538131714, -0.1052267923951149, -0.41127362847328186, 0.06349518150091171, 0.019068410620093346, 0.0861579105257988, 0.1944347470998764, -0.0744396522641182, 0.0008006261778064072, 0.04142744839191437, 0.007993627339601517, 0.10397608578205109, -0.1258714646100998, 0.3151514530181885, -0.06401868909597397, 0.23383235931396484, -0.36265259981155396, -0.04204845800995827, 0.11658884584903717, -0.14441163837909698, -0.11424051970243454, -0.08176878094673157, 0.12133799493312836, 0.21518802642822266, -0.10429737716913223, -0.10787872970104218, -0.0810229554772377, 0.06173388659954071, 0.07425297796726227, -0.2496238797903061, 0.1215977817773819, -0.0470631942152977, -0.3135247826576233, 0.047359030693769455, -0.006238029804080725, -0.055161863565444946, 0.011315048672258854, 0.10721404105424881, -0.07493208348751068, 0.12094220519065857, 0.034229740500450134, 0.26230940222740173, 0.12266791611909866, 0.10082022845745087, 0.16944020986557007, -0.12804774940013885, 0.15248189866542816, -0.3305220901966095, -0.07073767483234406, 0.025841789320111275, 0.03440069407224655, 0.14465904235839844, 0.10750991851091385, 0.03844631463289261, -0.1544140875339508, 0.18447928130626678, 0.15078192949295044, -0.18361853063106537, 0.0027308883145451546, -0.21367529034614563, 0.042439885437488556, 0.020256604999303818, 0.10765156149864197, 0.10830178111791611, -0.22377687692642212, -0.007769330870360136, -0.34583619236946106, -0.06862952560186386, 0.009299901314079762, -0.11389853060245514, 0.27320539951324463, -0.012971818447113037, 0.17708593606948853, -0.025526640936732292, -0.19201983511447906, 0.13869379460811615, -0.32047897577285767, 0.0744418129324913, 0.12173294275999069, -0.07248678058385849, 0.08091920614242554, -0.138821080327034, -0.08876117318868637, 0.26450851559638977, -0.10210021585226059, -0.17752763628959656, -0.012857645750045776, 0.054762497544288635, 0.0957319512963295, -0.04832296445965767, -0.0601988360285759, -0.09257888048887253, -0.050288982689380646, -0.17923356592655182, -0.1108797937631607, -0.029267359524965286, 0.18364772200584412, -0.044235773384571075, -0.038972802460193634, 0.005609882529824972, -0.11399935185909271, -0.02894796058535576, -0.3018660545349121, -0.010845311917364597, -0.21646520495414734, 0.27835920453071594, -0.40893062949180603, 0.4542716443538666, 0.0030519042629748583, 0.13404794037342072, 0.4864543378353119, 0.14235980808734894, -0.14056776463985443, -0.0015208610566332936, 0.30225670337677, 0.018257388845086098, -0.2419019192457199, 0.29724520444869995, 0.19080999493598938, 0.14263226091861725, -0.010486952029168606, 0.08122796565294266, 0.1418292373418808, -0.19935768842697144, -0.07145826518535614, 0.0666346326470375, 0.3322167992591858, -0.1849386841058731, 0.06568518280982971, -0.43258145451545715, 0.07722250372171402, 0.20446111261844635, -0.09352003037929535, 0.24741803109645844, -0.028157813474535942, 0.021474074572324753, -0.02561662346124649, 0.2139551341533661, -0.030019935220479965, 0.0021860236302018166, 0.17141656577587128, 0.13244327902793884, -0.3001730740070343, -0.08339883387088776, 0.029266389086842537, 0.07787836343050003, 0.08334386348724365, 0.168312668800354, 0.5960925817489624, 0.2522439956665039, 0.028304675593972206, 0.1384110003709793, 0.16388735175132751, -0.08842141181230545, -0.011227468028664589, -0.031167175620794296, -0.5021822452545166, -0.023961663246154785, -0.12015745788812637, 0.3424815535545349, -0.24379418790340424, 0.1333247870206833, 0.0070272223092615604, 0.13296781480312347, -0.04111124947667122, -0.10071896761655807, 0.034581903368234634, 0.07403288036584854, -0.45856454968452454, 0.3307487964630127, 0.002234682207927108, 0.05783095210790634, 0.30273035168647766, -0.09879981726408005, -0.17119649052619934, -0.22525453567504883, -0.02209090255200863, -0.04362192749977112, -0.364503413438797, -0.35537341237068176, 0.03815101087093353, 0.08081785589456558, 0.21608217060565948, -0.05800648406147957, 0.09295328706502914, 0.0787910521030426, -2.233362647530157e-05, -0.009461061097681522, 0.31168708205223083, -0.22885990142822266, -0.16774702072143555, -0.28453126549720764, 0.04328566789627075, 0.2214774489402771, -0.02347687818109989, 0.0951065719127655, -0.06637786328792572, -0.07888202369213104, -0.030242305248975754, -0.03241750970482826, 0.05926189199090004, 0.07121393084526062, -0.09908830374479294, 0.03994598612189293, 0.05053558200597763, -0.02577393129467964, 0.17452609539031982, -0.20422299206256866, -0.05601925775408745, -0.09167322516441345, -0.09946850687265396, 0.13767406344413757, 0.04171353206038475, 0.09957274794578552, 0.10078586637973785, 0.098541259765625, 0.11105307191610336, -0.04043612629175186, -0.03221370652318001, -0.0043862429447472095, -0.08720164746046066, -0.25664272904396057, -0.2007257044315338, 0.09129918366670609, 0.14065949618816376, 0.17522397637367249, -0.09607725590467453, -0.0069197616539895535, 0.041330739855766296, 0.016204969957470894, 0.053946442902088165, 0.10947628319263458, -0.13534604012966156, 0.12751491367816925, 0.018979443237185478, 0.10061194747686386, 0.05494755133986473, -0.31459370255470276, 0.06843002140522003, 0.07343173772096634, -0.33161813020706177, 0.09966591000556946, 0.032085709273815155, 0.10824129730463028, -0.07757379114627838, 0.1454232931137085, 0.16697728633880615, 0.0716896504163742, -0.0610341913998127, 0.10553833097219467, 0.07825232297182083, -0.00862315483391285, -0.06626249104738235, 0.17018689215183258, -0.09087485820055008, -0.1173010841012001, 0.35547682642936707, 0.18484874069690704, -0.14552591741085052, 0.07949069142341614, -0.10779625922441483, 0.03372540324926376, 0.09362185746431351, 0.014863284304738045, -0.1944771409034729, -0.018878811970353127, -0.0010100676445290446, 0.08413451910018921, 0.06319461017847061, -0.04965059086680412, 0.12798555195331573, 0.1480274498462677, -0.2015514373779297, 0.0076745436526834965, -0.0512031652033329, -0.06562618166208267, -0.2501410245895386, 0.16414739191532135, -0.0325235016644001, -0.004163752775639296, 0.20503121614456177, 0.10989726334810257, 0.015626097097992897, 0.11891108006238937, -0.06802758574485779, 0.003498643171042204, 0.054787732660770416, 0.09315305203199387, 0.04181074723601341, 0.016983244568109512, 0.17598532140254974, 0.006578924134373665, -0.047356218099594116, -0.30784764885902405, 0.06334686279296875, 0.08727561682462692, -0.36790382862091064, 0.13993260264396667, -0.1575920581817627, -0.09607147425413132, -0.00712395366281271, -0.034016065299510956, 0.3069970905780792, 0.027705274522304535, -0.12237844616174698, 0.03755646571516991, 0.22742784023284912, -0.07228467613458633, -0.07703495770692825, 0.27558451890945435, 0.14748571813106537, 0.07196221500635147, 0.31039437651634216, -0.16107498109340668, -0.04296485707163811, 0.01599346473813057, 0.46728429198265076, 0.010249359533190727, -0.3050853908061981, 0.01690356619656086, -0.24825026094913483, 0.0655457153916359, 0.126179501414299, 0.08632878959178925, -0.17322900891304016, -0.06682062894105911, -0.06135904788970947, 0.36768102645874023, 0.11199961602687836, 0.23355227708816528, -0.14522728323936462, 0.06270749866962433, -0.31251123547554016, -0.23833775520324707, 0.02084193006157875, -0.04037999361753464, 0.10888931155204773, -0.04746942222118378, -0.19173173606395721, -0.19585096836090088, -0.3233589828014374, 0.17261599004268646, 0.06900003552436829, -0.02844424545764923, 0.1900601089000702, 0.1529947966337204, 0.014388282783329487, -0.1591675728559494, 0.11039359867572784, -0.13719362020492554, -0.2606002390384674, 0.09408514201641083, -0.2739281952381134, -0.257811576128006, 0.028178611770272255, -0.06140170246362686, -0.1332656741142273, 0.3392069935798645, 0.05875086784362793, -0.21411043405532837, -0.23900160193443298, 0.16878841817378998, 0.1222340315580368, 0.21671730279922485, -0.1194460391998291, -0.02864573895931244, -0.1619073897600174, -0.10812714695930481, -0.2586338520050049, -0.13302777707576752, 0.04305311664938927, -0.08742499351501465, 0.11479834467172623, 0.12783260643482208, -0.17653609812259674, -0.011927410960197449, 0.04872259870171547, 0.0906856581568718, -0.10573665052652359, -0.04952617362141609, 0.3591865599155426, -0.1366904377937317, -0.1440112143754959, 0.037186700850725174, 0.044964224100112915, 0.10898225754499435, -0.14634235203266144, 0.10500168800354004, -0.04622368514537811, 0.0017684968188405037, -0.1269499510526657, 0.0026337821036577225, -0.05348098650574684, 0.10835779458284378, -0.10853754729032516, 0.013292907737195492, -0.012366495095193386, -0.16117264330387115, 0.09301186352968216, -0.09964342415332794, 0.22295382618904114, 0.040981538593769073, -0.27961769700050354, -0.2821550965309143, -0.19225847721099854, 0.07722892612218857, -0.003286100225523114, -0.1790589839220047, 0.03219643607735634, 0.09546253830194473, 0.08142092078924179, -0.12621043622493744, 0.11979100108146667, 0.07724966108798981, -0.009983999654650688, 0.10099177807569504, -0.30724000930786133, -0.1324627548456192, 0.11879183351993561, 0.12270379066467285, -0.16418926417827606, 0.27797773480415344, 0.029870113357901573, 0.0566384494304657, -0.02057245559990406, 0.24202683568000793, 0.10002847760915756, 0.03381064906716347, -0.04902234300971031, 0.04391764476895332, -0.030540281906723976, -0.397868812084198, -0.2848500609397888, 0.07097084820270538, -0.0021901470609009266, -0.06567320227622986, 0.08367882668972015, 0.2642176151275635, -0.08010797947645187, -0.1431186944246292, 0.10782857239246368, 0.12069101631641388, 0.036344900727272034, -0.1582135558128357, -0.1933971494436264, -0.07405077666044235, -0.23144905269145966, -0.060315411537885666, 0.15324778854846954, -0.04899141937494278, 0.10994062572717667, -0.1792210340499878, -0.1689428985118866, 0.05349648371338844, -0.09228881448507309, -0.19510865211486816, -0.06808768212795258, 0.050361376255750656, -0.011239645071327686, 0.04954742640256882, 0.09208381921052933, -0.12617306411266327, 0.27353912591934204, -0.018179936334490776, -0.20133765041828156, 0.014036986976861954, -0.10214133560657501, -0.1450911909341812, -0.05993892252445221, -0.014900347217917442, -0.10553546994924545, -0.04885153844952583, 0.2546287775039673, -0.2240687757730484, -0.1509036123752594, -0.08414580672979355, -0.10340181738138199, -0.0019119317876175046, 0.1220836341381073, -0.13087305426597595, -0.02572556398808956, 0.0010147460270673037, -0.08172110468149185, -0.1480642557144165, -0.10290100425481796, -0.08387283235788345, -0.08246411383152008, 0.17767494916915894, 0.08818358182907104, 0.10813640058040619, -0.11924805492162704, 0.040893662720918655, 0.14726461470127106, 0.2165040671825409, 0.09213006496429443, 0.09621647000312805, -0.04364484176039696, 0.03219860419631004, -0.08905190974473953, 0.029540516436100006, -0.11122157424688339, 0.21662834286689758, 0.1424851417541504, -0.20088331401348114, -0.07564365863800049, -0.16315582394599915, -0.06741100549697876, 0.0850372314453125, 0.32883140444755554, 0.12801730632781982, 0.6909974217414856, 0.12426786124706268, -0.14705991744995117, -0.7474910020828247, -0.22161957621574402, 0.170023575425148, -0.08299793303012848, -0.284822940826416, 0.026480313390493393, 0.1620515137910843, -0.0889507606625557, 0.1188681423664093, 0.12561416625976562, -0.1848178207874298, 0.18383191525936127, -0.11604677885770798, 0.06772807240486145, -0.3483847677707672, 0.23702608048915863, -0.12105634063482285, 0.00043110473779961467, 0.22299428284168243, -0.03532814607024193, 0.3053410053253174, -0.37288394570350647, 0.23316308856010437, 0.11779371649026871, -0.40814927220344543, 0.5184540152549744, 0.16220268607139587, -0.21796868741512299, 0.11643849313259125, 0.1706136018037796, 0.21646159887313843, -0.5495219230651855, 0.4797987937927246, -0.051838163286447525, -0.5130645036697388, 0.1124868243932724, 0.20888672769069672, -0.12222737073898315, -0.21352502703666687, -0.519070029258728, 0.29175102710723877, 0.17754898965358734, 0.11767011135816574, 0.5106974840164185, 0.14923758804798126, -0.062244635075330734, -0.040782902389764786, -0.0026142613496631384, -0.5203796029090881, 0.03145179525017738, 0.1000361293554306, 0.2034836858510971, 0.2024606317281723, 0.0017918715020641685, 0.22371096909046173, -0.026748018339276314, 0.1176101490855217, -0.07912670075893402, 0.09162189811468124, -0.0650821402668953, 0.0472668819129467, -0.022967364639043808, -0.04410671815276146, 0.03309787064790726, 0.10212331265211105, -0.04412167891860008, 0.0026075521018356085, -0.03059745766222477, -0.04832929000258446, 0.09687387943267822, -0.00804890040308237, 0.08247768133878708, 0.0001349668891634792, 0.048713549971580505, 0.07127093523740768, 0.1377674788236618, -0.013678343035280704, -0.016811387613415718, 0.05398711562156677, -0.014666804112493992, 0.04710448533296585, 0.04498840868473053, -0.019823800772428513, -0.028008025139570236, 0.032121509313583374, 0.026066260412335396, -0.022553566843271255, -0.020878009498119354, 0.021398520097136497, 0.05106345936655998, 0.038946133106946945, -0.017071425914764404, -0.10955134779214859, -0.10769593715667725, -0.05380793660879135, -0.027492836117744446, -0.02882670797407627, 0.10082318633794785, 0.08398633450269699, -0.022750023752450943, -0.031533341854810715, -0.012540421448647976, 0.044315941631793976, 0.020107746124267578, -0.01590488664805889, -0.041059158742427826, -0.025537293404340744, -0.034732602536678314, -0.0409860797226429, 0.013192293234169483, 0.07612388581037521, -0.09800560027360916, 0.014713402837514877, 0.09373126178979874, -0.05936247110366821, 0.02287474274635315, -0.030789794400334358, 0.045263227075338364, -0.02847626432776451, -0.05402553081512451, -0.03665465489029884, 0.08800362795591354, -0.11902716010808945, -0.2846737205982208, -0.2600070536136627, -0.09607105702161789, -0.1023280993103981, -0.2853623926639557, -0.16297702491283417, 0.14867737889289856, 0.20868778228759766, 0.051178716123104095, -0.15946611762046814, 0.011040065437555313, 0.3032744824886322, -0.5695059895515442, 0.11827833205461502, -0.29195597767829895, -0.35186174511909485, -0.40174031257629395, 0.7852434515953064, -0.5064590573310852, -0.1590326428413391, -0.29675063490867615, 0.3683105707168579, -0.3311765789985657, -0.2820080816745758, 0.531171441078186, 0.2755575478076935, 0.019587282091379166, 0.09527503699064255, 0.20038437843322754, 0.22612427175045013, 0.10499968379735947, -0.36532244086265564, -0.2752512991428375, -0.22776420414447784, -0.16650137305259705, 0.3227957487106323, 0.22992375493049622, 0.10063224285840988, -0.07150044292211533, -0.02116088569164276, 0.09118600934743881, -0.1412600576877594, -0.3035961985588074, 0.11043630540370941, -0.06121326610445976, 0.22820249199867249, 0.28048980236053467, -0.12026970833539963, 0.45185989141464233, 0.13887432217597961, -0.4274449050426483, -0.3062896430492401, -0.6471056342124939, -0.15360505878925323, -0.17129066586494446, -0.14869149029254913, 0.15257246792316437, 0.27428165078163147, 0.18884968757629395, -0.1364649087190628, -0.04195605218410492, -0.07030384242534637, 0.2611086964607239, -0.18049561977386475, -0.32721665501594543, -0.25974398851394653, -0.5001257658004761, -0.06992978602647781, -0.3721964955329895, -0.09720113128423691, 0.21162357926368713, 0.22238364815711975, 0.2673739194869995, -0.17892517149448395, 0.36521440744400024, -0.04821152240037918, 0.557243824005127, -0.3342078924179077, 0.06693801283836365, 0.1431165635585785, 0.14648981392383575, -0.10582439601421356, -0.06739521026611328, -0.05155297368764877, 0.4051807224750519, -0.10311221331357956, -0.6240912675857544, 0.25080937147140503, -0.07912112772464752, 0.6856826543807983, 0.33264613151550293, -0.11500931531190872, 0.0881904810667038, -0.4062626361846924, -0.10664846748113632, -0.11737038940191269, 0.3678731322288513, -0.12839309871196747, 0.06156361848115921, 0.08186564594507217, 0.12053627520799637, 0.22365431487560272, -0.2894878089427948, 0.40474146604537964, -0.37624576687812805, 0.1456346958875656, 0.061048127710819244, -0.10615543276071548, 0.11077399551868439, -0.06631636619567871, 0.48284146189689636, -0.12362589687108994, 0.3952336013317108, 0.04749995097517967, 0.1030609980225563, 0.03200289234519005, -0.37234896421432495, -0.25118735432624817, 0.44196683168411255, 0.02473263442516327, 0.1357608139514923, 0.06440470367670059, 0.13427914679050446, -0.08629626780748367, 0.15380394458770752, -0.013527445495128632, 0.22258874773979187, 0.47938093543052673, 0.18773199617862701, 0.17239196598529816, -0.14420175552368164, -0.5098024010658264, -0.43490487337112427, -0.5062031745910645, 0.2513348162174225, 0.1651429682970047, 0.3784586191177368, -0.015162996016442776, -0.317658394575119, 0.17505905032157898, 0.15540416538715363, -0.21082541346549988, 0.2285204380750656, -0.16961455345153809, 0.20999936759471893, 0.08454049378633499, -0.0950496569275856, -0.21674329042434692, -0.44212400913238525, -0.477688193321228, 0.2854515314102173, -0.19847601652145386, 0.12981021404266357, 0.23316015303134918, 0.18550434708595276, 0.18070726096630096, 0.20395880937576294, 0.387969970703125, -0.3214331567287445, -0.14877581596374512, -0.03853059932589531, 0.32044631242752075, 0.1291879564523697, 0.24265021085739136, 0.2326933890581131, -0.4311327636241913, -0.35913795232772827, -0.010085970163345337, 0.45157450437545776, 0.26570630073547363, -0.05473542958498001, -0.20469705760478973, -0.04622381925582886, 0.34914931654930115, 0.07544658333063126, 0.3777553141117096, -0.0340956412255764, 0.3888654410839081, -0.07677776366472244, -0.1890198439359665, 0.08582833409309387, -0.034006036818027496, 0.03936029225587845, 0.22985033690929413, -0.6045705080032349, -0.18486300110816956, -0.23385101556777954, -0.2563334107398987, -0.19958606362342834, -0.04535912349820137, -0.20508144795894623, 0.20807811617851257, -0.5295701622962952, -0.17961663007736206, -0.1875952184200287, 0.06946916878223419, 0.047657232731580734, -0.2448175549507141, 0.010471493005752563, -0.14588315784931183, 0.4519329369068146, 0.48201659321784973, -0.48085808753967285, -0.09305418282747269, -0.050791408866643906, -0.09352125972509384, 0.2297508418560028, -0.1944650113582611, 0.02679271064698696, -0.1583976000547409, -0.17107924818992615, 0.2455933690071106, -0.11246956139802933, 0.062348056584596634, 0.1780317723751068, 0.3354521691799164, 0.07800223678350449, 0.2850121855735779, -0.039838481694459915, 0.2209339141845703, -0.33764365315437317, -0.04113020375370979, 0.30191051959991455, 0.0494188591837883, 0.34354090690612793, 0.21055400371551514, -0.020180106163024902, 0.024482013657689095, 0.08347867429256439, -0.12017418444156647, 0.001762145315296948, 0.12458090484142303, -0.007326106075197458, 0.4215456247329712, -0.05723905563354492, 0.31662410497665405, -0.1645800620317459, -0.08308233320713043, -0.20984362065792084, 0.39266228675842285, 0.23895397782325745, -0.4126181900501251, -0.01878875121474266, 0.05798310786485672, -0.10453987121582031, -0.24080541729927063, -0.1839553564786911, 0.12380041927099228, 0.14233505725860596, -0.010923520661890507, 0.22262068092823029, 0.01704489067196846, 0.4899848401546478, 0.23042401671409607, -0.03879326954483986, 0.1260700821876526, -0.02950179949402809, 0.05965879559516907, -0.013552119955420494, 0.0031593884341418743]);
const OBSTACLES = wallAABBs.map(w=>({...w})).concat(debris.map(d=>({x:d.x+d.width/2,y:d.y+d.height/2,w:d.width,h:d.height})));
function senseReal(env,out,wp){
  const a=env.agent,b=env.box,d=wp||env.dest,near=env.near(a,450);
  for(let i=0;i<8;i++){
    const ang=a.face+i*Math.PI/4,dx=Math.cos(ang),dy=Math.sin(ang);
    let t=Infinity;
    if(dx>1e-9)t=Math.min(t,(W*T-a.x)/dx);else if(dx<-1e-9)t=Math.min(t,-a.x/dx);
    if(dy>1e-9)t=Math.min(t,(H*T-a.y)/dy);else if(dy<-1e-9)t=Math.min(t,-a.y/dy);
    for(const w of near)t=Math.min(t,rayAABB(a.x,a.y,dx,dy,w.x,w.y,w.w/2,w.h/2));
    t=Math.min(t,rayAABB(a.x,a.y,dx,dy,b.x,b.y,BOX.half,BOX.half));
    out[i]=clamp(t/400,0,1);
  }
  const bcx=b.x-a.x,bcy=b.y-a.y,bd=Math.hypot(bcx,bcy)||1;
  out[8]=clamp(bcx/600,-1,1);out[9]=clamp(bcy/600,-1,1);out[10]=clamp(bd/700,0,1);
  const dcx=d.x-b.x,dcy=d.y-b.y,dd=Math.hypot(dcx,dcy)||1;
  out[11]=clamp(dcx/1200,-1,1);out[12]=clamp(dcy/1200,-1,1);out[13]=clamp(dd/1500,0,1);
  out[14]=clamp((d.x-a.x)/1200,-1,1);out[15]=clamp((d.y-a.y)/1200,-1,1);
  const wpx=wp?wp.x:d.x,wpy=wp?wp.y:d.y;
  out[16]=clamp((wpx-b.x)/300,-1,1);out[17]=clamp((wpy-b.y)/300,-1,1);
  out[18]=clamp(Math.hypot(wpx-b.x,wpy-b.y)/400,0,1);
  out[19]=clamp(a.vx/140,-1,1);out[20]=clamp(a.vy/140,-1,1);
  out[21]=clamp(b.vx/140,-1,1);out[22]=clamp(b.vy/140,-1,1);
  const relBox=Math.atan2(bcy,bcx)-a.face;
  out[23]=Math.sin(relBox);out[24]=Math.cos(relBox);
  const relPush=Math.atan2(dcy,dcx)-a.face;
  out[25]=Math.sin(relPush);out[26]=Math.cos(relPush);
}

class NeuralInner{
  constructor(genome){this.genome=genome;this.state='align';this.stuckTimer=0;
    this.input=new Float32Array(27);this.out=new Float32Array(4);this.lastBox=null;}
  act(env){
    senseReal(env,this.input,env.dest);
    forward(this.genome,this.input,this.out);
    let vx=this.out[0]*HUMAN.speed,vy=this.out[1]*HUMAN.speed;
    const vl=Math.hypot(vx,vy);if(vl>HUMAN.speed){vx*=HUMAN.speed/vl;vy*=HUMAN.speed/vl;}
    const d=dist(env.agent,env.box);
    this.state=d<110?'push':'align';
    return {vx,vy,face:Math.atan2(this.out[3],this.out[2])};
  }
}

class StudentAgent extends Etapa12Agent{
  constructor(genome,dest){ super(V2_PARAMS,OBSTACLES,{w:W*T,h:H*T},dest); this.inner=new NeuralInner(genome); }
}
function scenario(seed){
  const rnd=mulberry32(seed),dest=DOORS[seed%2];let boxC;
  do{boxC={x:(8+rnd()*18)*T,y:(29+rnd()*8)*T};}while(dist(boxC,dest)<450);
  const ang=rnd()*Math.PI*2;
  const agentPos={x:clamp(boxC.x+Math.cos(ang)*170,30,W*T-30),y:clamp(boxC.y+Math.sin(ang)*170,30,H*T-30)};
  return {seed,dest,boxC,agentPos,orientacao:seed%2===0?'norte':'sul'};
}
function makeEpisode(seed){
  const s=scenario(seed);
  const env=new FastEnvB({x:s.boxC.x-28,y:s.boxC.y-28,width:56,height:56},{...s.dest},s.agentPos,OBSTACLES.map(w=>({...w})));
  const agent=new StudentAgent(GENOME,{x:s.dest.x,y:s.dest.y});
  return {s,env,agent};
}
const FLOOR = __MAP_JSON__.data.map.layers.find(l=>l.name==='floor').data;
const WALLS = __MAP_JSON__.data.map.layers.find(l=>l.name==='walls').data;
const TREES = __MAP_JSON__.data.map.layers.find(l=>l.name==='trees').data;
if(typeof module!=='undefined' && module.exports){
  module.exports={forward,senseReal,NeuralInner,StudentAgent,makeEpisode,scenario,GENOME,ARCH,DOORS,W,H,T,wallAABBs,debris,OBSTACLES,HUMAN,BOX,dist};
}

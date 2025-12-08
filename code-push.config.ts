import {
  CliConfigInterface,
  ReleaseHistoryInterface,
} from '@bravemobile/react-native-code-push';
import path from 'path';
import fs from 'fs';

// Utilizar se for hospedar nesse projeto
// const SERVER_ROOT = path.join(process.cwd(), 'codepush-server');

//Substituir pelo diretório onde ficará hospedado os histories e bundles
const SERVER_ROOT = path.join(
  '/Users/victor/Documents/Prog/otaServer',
  'codepush-server',
);

if (!fs.existsSync(SERVER_ROOT)) {
  fs.mkdirSync(SERVER_ROOT, { recursive: true });
}

const Config: CliConfigInterface = {
  bundleUploader: async (
    source: string,
    platform: 'ios' | 'android',
    identifier = 'staging',
  ) => {
    const destDir = path.join(SERVER_ROOT, 'bundles', platform, identifier);
    fs.mkdirSync(destDir, { recursive: true });

    const fileName = `${Date.now()}.bundle`;
    const destPath = path.join(destDir, fileName);

    fs.copyFileSync(source, destPath);

    return {
      downloadUrl: `http://192.168.18.228:3000/bundles/${platform}/${identifier}/${fileName}`,
    };
  },

  getReleaseHistory: async (
    targetBinaryVersion: string,
    platform: 'ios' | 'android',
    identifier = 'staging',
  ) => {
    const filePath = path.join(
      SERVER_ROOT,
      'histories',
      platform,
      identifier,
      `${targetBinaryVersion}.json`,
    );

    if (!fs.existsSync(filePath)) {
      return { releases: [] };
    }

    const json = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(json);
  },

  setReleaseHistory: async (
    targetBinaryVersion: string,
    jsonFilePath: string,
    releaseInfo: ReleaseHistoryInterface,
    platform: 'ios' | 'android',
    identifier = 'staging',
  ) => {
    const destDir = path.join(SERVER_ROOT, 'histories', platform, identifier);
    fs.mkdirSync(destDir, { recursive: true });

    const destPath = path.join(destDir, `${targetBinaryVersion}.json`);
    fs.copyFileSync(jsonFilePath, destPath);
  },
};

module.exports = Config;

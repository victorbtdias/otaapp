/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import CodePush, {
  UpdateCheckRequest,
} from '@bravemobile/react-native-code-push';
import axios from 'axios';
import { useState } from 'react';
import {
  Button,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

function findKeyByValue(object: Record<string, unknown>, value: unknown) {
  return Object.keys(object).find(key => object[key] === value);
}

function GetMetadataResult({ value }: { value: string }) {
  return (
    <TextInput
      value={value}
      style={{
        borderWidth: 1,
        padding: 4,
        color: 'black',
      }}
      editable={false}
      multiline
    />
  );
}

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  const [syncResult, setSyncResult] = useState('');
  const [progress, setProgress] = useState(0);
  const [runningMetadata, setRunningMetadata] = useState('');
  const [pendingMetadata, setPendingMetadata] = useState('');
  const [latestMetadata, setLatestMetadata] = useState('');

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        <Button
          title={'Check for updates'}
          onPress={() => {
            CodePush.sync(
              {
                installMode: CodePush.InstallMode.IMMEDIATE,
                updateDialog: true,
              },
              status => {
                const statusKey = findKeyByValue(CodePush.SyncStatus, status);
                setSyncResult(statusKey ?? '');
              },
              ({ receivedBytes, totalBytes }) => {
                setProgress(Math.round((receivedBytes / totalBytes) * 100));
              },
            );
          }}
        />
        <Text>{`Check result: ${syncResult}`}</Text>
        <Text>{`Download progress: ${progress > 0 ? progress + '%' : ''
          }`}</Text>
        <Button
          title={'Clear updates'}
          onPress={() => {
            CodePush.clearUpdates();
            setSyncResult('');
            setProgress(0);
          }}
        />
        <Button
          title={'Get update metadata'}
          onPress={async () => {
            const [running, pending, latest] = await Promise.all([
              CodePush.getUpdateMetadata(CodePush.UpdateState.RUNNING),
              CodePush.getUpdateMetadata(CodePush.UpdateState.PENDING),
              CodePush.getUpdateMetadata(CodePush.UpdateState.LATEST),
            ]);
            setRunningMetadata(JSON.stringify(running, null, 2));
            setPendingMetadata(JSON.stringify(pending, null, 2));
            setLatestMetadata(JSON.stringify(latest, null, 2));
          }}
        />
        <Button
          title={'Restart app'}
          onPress={() => {
            CodePush.restartApp();
          }}
        />
        <Text>Running:</Text>
        <GetMetadataResult value={`${runningMetadata}`} />
        <Text>Pending:</Text>
        <GetMetadataResult value={`${pendingMetadata}`} />
        <Text>Latest:</Text>
        <GetMetadataResult value={`${latestMetadata}`} />
      </ScrollView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: 'red',
  },
  content: {
    padding: 60,
    gap: 10,
  },
});

async function releaseHistoryFetcher(updateRequest: UpdateCheckRequest) {
  const platform = Platform.OS;
  const jsonFileName = `${updateRequest.app_version}.json`;
  const identifier = 'staging';

  try {
    const { data: releaseHistory } = await axios.get(
      `http://192.168.18.228:3000/histories/${platform}/${identifier}/${jsonFileName}`,
      {
        headers: {
          Accept: 'application/json',
        },
      },
    );

    console.log('releaseHistory response', releaseHistory);
    return releaseHistory;
  } catch (error) {
    console.error('releaseHistory error', error);
    throw error;
  }
}

export default CodePush({
  checkFrequency: CodePush.CheckFrequency.MANUAL,
  releaseHistoryFetcher,
})(App);

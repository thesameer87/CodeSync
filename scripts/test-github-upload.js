/**
 * Quick diagnostic script that tests the GitHub Contents API upload
 * using the same logic as our GitHubAdapter.
 * 
 * Usage: node scripts/test-github-upload.js <PAT> <owner/repo>
 */

const token = process.argv[2];
const repo = process.argv[3];

if (!token || !repo) {
  console.error('Usage: node scripts/test-github-upload.js <GITHUB_PAT> <owner/repo>');
  process.exit(1);
}

// Same encoding as LeetHub: btoa(unescape(encodeURIComponent(data)))
function encodeToBase64(data) {
  return Buffer.from(data, 'utf-8').toString('base64');
}

async function getFileSha(path) {
  const url = `https://api.github.com/repos/${repo}/contents/${path}`;
  console.log(`[GET SHA] ${url}`);
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `token ${token}`,
        'Accept': 'application/vnd.github.v3+json',
      },
    });
    console.log(`[GET SHA] Status: ${res.status}`);
    if (!res.ok) {
      if (res.status === 404) {
        console.log(`[GET SHA] File does not exist yet (404). Will create new.`);
        return null;
      }
      const text = await res.text();
      console.log(`[GET SHA] Error body: ${text}`);
      return null;
    }
    const data = await res.json();
    console.log(`[GET SHA] Found existing SHA: ${data.sha}`);
    return data.sha;
  } catch (err) {
    console.error(`[GET SHA] Exception:`, err.message);
    return null;
  }
}

async function uploadFile(path, content, message, sha) {
  const url = `https://api.github.com/repos/${repo}/contents/${path}`;
  console.log(`[UPLOAD] ${url}`);

  const body = { message, content };
  if (sha) body.sha = sha;

  console.log(`[UPLOAD] Body keys: ${Object.keys(body).join(', ')}`);
  console.log(`[UPLOAD] Content length (base64): ${content.length}`);

  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      'Authorization': `token ${token}`,
      'Accept': 'application/vnd.github.v3+json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  console.log(`[UPLOAD] Status: ${res.status}`);
  const responseText = await res.text();
  
  if (!res.ok) {
    console.error(`[UPLOAD] FAILED! Status: ${res.status}`);
    console.error(`[UPLOAD] Response: ${responseText}`);
    return null;
  }

  const result = JSON.parse(responseText);
  console.log(`[UPLOAD] SUCCESS! File SHA: ${result.content.sha}, Commit SHA: ${result.commit.sha}`);
  return result;
}

async function main() {
  console.log('=== CodeSync GitHub Upload Test ===');
  console.log(`Repo: ${repo}`);
  console.log(`Token: ${token.substring(0, 6)}...${token.substring(token.length - 4)}`);
  console.log('');

  // Step 1: Verify token
  console.log('--- Step 1: Verify Token ---');
  const userRes = await fetch('https://api.github.com/user', {
    headers: { 'Authorization': `token ${token}`, 'Accept': 'application/vnd.github.v3+json' }
  });
  console.log(`GET /user Status: ${userRes.status}`);
  if (userRes.ok) {
    const user = await userRes.json();
    console.log(`Authenticated as: ${user.login}`);
  } else {
    console.error(`Authentication FAILED: ${userRes.status}`);
    console.error(await userRes.text());
    process.exit(1);
  }

  // Step 2: Verify repo access
  console.log('\n--- Step 2: Verify Repo Access ---');
  const repoRes = await fetch(`https://api.github.com/repos/${repo}`, {
    headers: { 'Authorization': `token ${token}`, 'Accept': 'application/vnd.github.v3+json' }
  });
  console.log(`GET /repos/${repo} Status: ${repoRes.status}`);
  if (repoRes.ok) {
    const repoData = await repoRes.json();
    console.log(`Repo: ${repoData.full_name}, Private: ${repoData.private}`);
    console.log(`Permissions: admin=${repoData.permissions?.admin}, push=${repoData.permissions?.push}, pull=${repoData.permissions?.pull}`);
  } else {
    console.error(`Repo access FAILED: ${repoRes.status}`);
    console.error(await repoRes.text());
    process.exit(1);
  }

  // Step 3: Try uploading a test file
  console.log('\n--- Step 3: Upload Test File ---');
  const testPath = 'test-codesync/Solution.java';
  const testContent = encodeToBase64('class Solution {\n    // Test file from CodeSync\n}');
  const testMessage = 'CodeSync: Test upload';

  const sha = await getFileSha(testPath);
  const result = await uploadFile(testPath, testContent, testMessage, sha);

  if (result) {
    console.log('\n=== TEST PASSED ===');
    console.log(`File uploaded successfully to ${repo}/${testPath}`);
    console.log(`Commit URL: https://github.com/${repo}/commit/${result.commit.sha}`);
  } else {
    console.log('\n=== TEST FAILED ===');
    console.log('The upload failed. Check the error messages above.');
  }
}

main().catch(err => {
  console.error('Unhandled error:', err);
  process.exit(1);
});

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DOC_TOPICS } from '../src/data/topics';
import { SYNTAX_DRILLS } from '../src/data/syntaxDrills';
import { TechTrack } from '../src/types/curriculum';

const examples = [
  ...DOC_TOPICS.filter((topic) => topic.track === TechTrack.Java)
    .flatMap((topic) => topic.practicalImplementation.examples.map((example) => example.code)),
  ...SYNTAX_DRILLS.filter((drill) => drill.track === TechTrack.Java).map((drill) => drill.solutionCode),
];

const directory = mkdtempSync(join(tmpdir(), 'stackatlas-jdk21-'));

try {
  const files = examples.map((code) => {
    const type = code.match(/^public (?:final class|sealed interface) (\w+)/m)?.[1];
    assert.ok(type, 'Java-track examples must declare a named public type.');
    const file = join(directory, `${type}.java`);
    writeFileSync(file, code);
    return file;
  });

  const smokeTest = join(directory, 'CurriculumCheck.java');
  writeFileSync(smokeTest, `
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.UUID;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

final class CurriculumCheck {
    public static void main(String[] args) throws Exception {
        assert PaymentStatus.formatMessage(new PaymentStatus.Paid("1")).equals("Paid: 1");
        assert PaymentStatus.formatMessage(new PaymentStatus.Failed("timeout")).equals("Failed: timeout");

        UUID id = UUID.fromString("9a2f0000-0000-4000-8000-000000000001");
        assert ChargeExample.describe(new ChargeExample.Captured(id, 42)).contains("42 cents");
        assert ChargeExample.describe(new ChargeExample.Declined("busy", true)).equals("Retry: busy");
        assert ChargeExample.describe(new ChargeExample.Declined("invalid", false)).equals("Rejected: invalid");
        assert ChargeExample.describe(new ChargeExample.PendingReview(id)).contains(id.toString());
        try {
            ChargeExample.describe(null);
            throw new AssertionError("A switch without case null must reject null");
        } catch (NullPointerException expected) {
            // Expected with no case null, even when the switch is exhaustive.
        }

        Instant now = Instant.EPOCH;
        var clock = Clock.fixed(now, ZoneOffset.UTC);
        var refreshes = new AtomicInteger();
        var cache = new TokenRefreshService(() -> {
            refreshes.incrementAndGet();
            return new TokenRefreshService.CachedToken("token", now.plusSeconds(60));
        }, clock);
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            var first = executor.submit(cache::getValidToken);
            var second = executor.submit(cache::getValidToken);
            assert first.get().equals("token");
            assert second.get().equals("token");
        }
        assert refreshes.get() == 1;
    }
}
`);

  execFileSync('javac', ['--release', '21', '-d', directory, ...files, smokeTest], { stdio: 'inherit' });
  execFileSync('java', ['-ea', '-cp', directory, 'CurriculumCheck'], { stdio: 'inherit' });
  console.log(`Compiled ${examples.length} Java-track examples and solutions and passed runtime checks.`);
} finally {
  rmSync(directory, { recursive: true, force: true });
}

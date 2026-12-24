import { Door, Lede, Title } from "@/components/account/parts";
import { SetupForm } from "./SetupForm";

/**
 * How Cryspar gets its first owner: someone who has an account and knows the
 * code that whoever runs the website has set. It happens once.
 */
export function Setup({ name, codeIsSet }: { name: string; codeIsSet: boolean }) {
  return (
    <Door>
      <Title>Become the first owner.</Title>
      <Lede>
        The admin portal has no owner yet. You are signed in as {name}; the setup code makes it you.
      </Lede>

      {codeIsSet ? (
        <SetupForm />
      ) : (
        <div className="mt-8 rounded-xl bg-amber-wash px-5 py-4 text-amber-ink">
          <h2 className="font-medium">There is no setup code yet.</h2>
          <p className="type-body mt-1">
            Set ADMIN_SETUP_CODE in the project’s environment to a long random value, at least 16
            characters, and deploy the website again. Then come back to this page.
          </p>
        </div>
      )}

      <dl className="type-body mt-10 space-y-5 border-t border-abyss/12 pt-6 text-fathom">
        <div>
          <dt className="font-medium text-abyss">{codeIsSet ? "Where the code is" : "Where the code goes"}</dt>
          <dd className="mt-1 wrap-anywhere">
            It is the value of ADMIN_SETUP_CODE in the project’s environment, set by whoever runs the
            website. On Vercel that is under Settings, Environment Variables. It works only until
            there is an owner, so you can delete it afterwards.
          </dd>
        </div>
        <div>
          <dt className="font-medium text-abyss">What an owner does</dt>
          <dd className="mt-1">
            An owner sees members’ files, answers them and reviews their words, as every admin does.
            Only an owner decides who is on the team. You can share that with someone, or hand it
            over, at any time.
          </dd>
        </div>
      </dl>
    </Door>
  );
}

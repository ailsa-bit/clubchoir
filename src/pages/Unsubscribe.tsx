import { useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

const Unsubscribe = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const started = useRef(false);
  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: async (value: string) => {
      const { error } = await supabase.functions.invoke("unsubscribe", { body: { token: value } });
      if (error) throw error;
    },
  });

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    mutate(token);
  }, [token, mutate]);

  return (
    <main className="min-h-[70vh] bg-background px-6 py-20">
      <section className="mx-auto max-w-xl rounded-xl border-t-4 border-primary bg-card p-8 shadow-sm sm:p-12">
        <p className="mb-3 font-heading text-sm font-bold uppercase tracking-wide text-primary">Club Choir</p>
        {!token && (
          <>
            <h1 className="mb-4 font-heading text-3xl font-bold">This link is incomplete</h1>
            <p className="mb-6 leading-7 text-muted-foreground">Please use the unsubscribe link from your email, or contact Ailsa at <a className="text-primary underline" href="mailto:ailsa@clubchoir.ca">ailsa@clubchoir.ca</a>.</p>
          </>
        )}
        {token && isPending && (
          <>
            <h1 className="mb-4 font-heading text-3xl font-bold">Updating your email preferences…</h1>
            <p className="leading-7 text-muted-foreground">Please keep this page open for a moment.</p>
          </>
        )}
        {token && isSuccess && (
          <>
            <h1 className="mb-4 font-heading text-3xl font-bold">You’re unsubscribed</h1>
            <p className="mb-6 leading-7 text-muted-foreground">You will no longer receive these Club Choir campaign emails.</p>
            <p className="leading-7 text-muted-foreground">If this was a mistake, please contact <a className="text-primary underline" href="mailto:ailsa@clubchoir.ca">ailsa@clubchoir.ca</a>.</p>
          </>
        )}
        {token && isError && (
          <>
            <h1 className="mb-4 font-heading text-3xl font-bold">We couldn’t update your preferences</h1>
            <p className="mb-6 leading-7 text-muted-foreground">Please contact <a className="text-primary underline" href="mailto:ailsa@clubchoir.ca">ailsa@clubchoir.ca</a> and Ailsa will remove you from the list.</p>
          </>
        )}
        <Link className="mt-6 inline-block font-medium text-primary underline" to="/">Back to Club Choir</Link>
      </section>
    </main>
  );
};

export default Unsubscribe;

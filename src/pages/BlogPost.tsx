import { useParams } from "react-router-dom";
import BlogPostTemplate from "@/components/BlogPostTemplate";
import NotFound from "@/pages/NotFound";
import { findBlogPost } from "@/data/blog";

const BlogPost = () => {
  const { slug } = useParams();
  const post = findBlogPost(slug);

  if (!post) {
    return <NotFound />;
  }

  return <BlogPostTemplate post={post} />;
};

export default BlogPost;

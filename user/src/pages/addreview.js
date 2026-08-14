import React, { useState } from "react";
import { Form } from "reactstrap";
import { useForm } from "react-hook-form";
import Axios from "axios";
import { motion } from "framer-motion";
import '../styles/addreview.css'; // Import new styles

function Addreview({ prid, onReviewAdded }) {
  let user = JSON.parse(localStorage.getItem("mydata"));
  const { register, handleSubmit } = useForm();
  const current = new Date();
  const upload_date = `${current.getDate()}/${current.getMonth() + 1}/${current.getFullYear()}`;
  const _id = prid;

  let u_email = user.u_email;
  let u_firstname = user.u_firstname;

  const [reviews, setReviews] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = () => {
    Axios.post("http://localhost:1137/api/addreview", {
      _id,
      u_email,
      u_firstname,
      reviews,
      upload_date,
    }).then((response) => {
      // Instead of alert, we can call a function passed via props
      // to notify the parent component, which can then show a message
      // and refresh the review list.
      if (onReviewAdded) {
        onReviewAdded();
      }
      setReviews("");
    }).catch(error => {
      console.error("Error adding review:", error);
      // Optionally handle error state here
    }).finally(() => {
      setIsSubmitting(false);
    });
  };

  return (
    <motion.div
      className="add-review-container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h3 className="add-review-title">📝 Add Your Review</h3>
      <Form onSubmit={handleSubmit(onSubmit)}>
        <textarea
          className="review-textarea"
          placeholder="Share your thoughts about the product..."
          value={reviews}
          onChange={(e) => setReviews(e.target.value)}
          rows="5"
          required
        />
        <motion.button
          type="submit"
          className="submit-review-btn"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.98 }}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Submitting...' : '🚀 Submit Review'}
        </motion.button>
      </Form>
    </motion.div>
  );
}

export default Addreview;

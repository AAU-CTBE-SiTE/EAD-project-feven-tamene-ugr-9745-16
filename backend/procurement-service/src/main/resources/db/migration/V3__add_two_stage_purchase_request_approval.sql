-- Add separate audit fields for the two approval stages.
ALTER TABLE purchase_requests
    ADD COLUMN department_head_approved_by BIGINT NULL,
    ADD COLUMN department_head_approved_at DATETIME NULL,
    ADD COLUMN procurement_approved_by BIGINT NULL,
    ADD COLUMN procurement_approved_at DATETIME NULL;

-- Move existing requests that were awaiting review to the first approval stage.
UPDATE purchase_requests
SET status = 'PENDING_DEPARTMENT_HEAD'
WHERE status = 'PENDING';

ALTER TABLE purchase_requests
    MODIFY COLUMN status VARCHAR(30) NOT NULL DEFAULT 'PENDING_DEPARTMENT_HEAD';

import React from 'react'
import styles from  './Card.module.css'

const Card = (props) => <div className={styles.container}>
    <div>
        {props.title && <div className={styles.title}>{props.title}</div>}
        <div className={styles.content}>
            {props.children}
        </div>
    </div>
</div>

export default Card